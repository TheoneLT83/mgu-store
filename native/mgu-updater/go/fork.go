package main

// TheoneLT83/mgu-store's own updater behaviour, beside the code it shares
// with robertnisipeanu/mgu-store: moved sources, automatic updates, the
// history op and the Store switch.

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"
)

// movedSources: repositories that moved (lower case); a stored source on the
// old one reads the new one from the next start (moveSources).
var movedSources = map[string]struct{ repo, channel string }{
	// Waze on cluster became Cluster functions in TheoneLT83/Cluster-apps (with waze-on-cluster and the cluster renderer)
	"robertnisipeanu/idrive-apps": {repo: "TheoneLT83/Cluster-apps", channel: "releases"},
}

// storeSwitch: the tool that makes robertnisipeanu's updater take this
// repository as the Store's own source.
const storeSwitch = "store-switch"

// Automatic updates (state/auto-update.json { on }, on unless turned off):
// while the updater is online with nothing to do, one update at a time,
// autoGapMs apart, the updater's own and the Store's last; their downloads
// and installs at a low CPU priority (autoNice), so the HMI keeps its speed.
// One the owner asks for (Install, Update all) puts what runs back to normal
// priority at once.
const (
	autoGapMs  = 120000
	autoTickMs = 60000
	autoNice   = 10
	// the uplink coming up reads the sources again only when no network source was read this recently
	uplinkReadFreshMs = 30 * 60 * 1000
)

var (
	lowMu       sync.Mutex
	lowChildren = map[int]bool{}
)

// gentle: child pid (a process group leader) at the low priority of an automatic update.
func gentle(pid int, low bool) {
	if !low || pid <= 0 {
		return
	}
	if syscall.Setpriority(syscall.PRIO_PROCESS, pid, autoNice) == nil {
		lowMu.Lock()
		lowChildren[pid] = true
		lowMu.Unlock()
	}
}

// ungentle: a child that ended.
func ungentle(pid int) {
	lowMu.Lock()
	delete(lowChildren, pid)
	lowMu.Unlock()
}

// hurry: what runs in the background at normal priority again (the deploy
// tool's process group, its build and copy steps included).
func hurry() {
	lowMu.Lock()
	pids := make([]int, 0, len(lowChildren))
	for pid := range lowChildren {
		pids = append(pids, pid)
	}
	lowChildren = map[int]bool{}
	lowMu.Unlock()
	for _, pid := range pids {
		_ = exec.Command("renice", "-n", "0", "-g", strconv.Itoa(pid)).Run()
		_ = syscall.Setpriority(syscall.PRIO_PROCESS, pid, 0)
	}
}

// moveSources: a stored source on a repository that moved reads the new one,
// under its own id, so what was installed from it (origins.json) updates
// from the new one as it did from the old; its listing is read afresh. With
// a source of the new repository there already, the old one goes and what
// came from it counts as that one's. One the owner removed brings nothing
// back: the new repository is not added as a default source in its place.
func (u *updater) moveSources() {
	if u.sourcesError != "" {
		return
	}
	ofRepo := func(list []O, repo string) O {
		for _, d := range list {
			if d["type"] == "github" && strings.EqualFold(str(d, "repo"), repo) {
				return d
			}
		}
		return nil
	}
	list := u.stored
	moved, originsMoved := false, false
	olds := make([]string, 0, len(movedSources))
	for old := range movedSources {
		olds = append(olds, old)
	}
	sort.Strings(olds)
	for _, old := range olds {
		to := movedSources[old]
		was := ofRepo(list, old)
		if was == nil {
			u.defaultAddedLike(old, to.repo)
			continue
		}
		wasID := str(was, "id")
		if there := ofRepo(list, to.repo); there != nil {
			var kept []O
			for _, d := range list {
				if str(d, "id") != wasID {
					kept = append(kept, d)
				}
			}
			list = kept
			for _, c := range u.origins {
				if o := obj(c); o != nil && o["source"] == wasID {
					o["source"] = there["id"]
					originsMoved = true
				}
			}
			logLine(fmt.Sprintf("source %s: %s moved to %s, which source %s reads; %s removed, what came from it updates from %s",
				wasID, str(was, "repo"), to.repo, str(there, "id"), wasID, str(there, "id")))
		} else {
			def := merged(was, O{"repo": to.repo})
			if to.channel != "" {
				def["channel"] = to.channel
			}
			next := make([]O, len(list))
			for i, d := range list {
				if str(d, "id") == wasID {
					next[i] = def
				} else {
					next[i] = d
				}
			}
			list = next
			os.Remove(u.cacheFile(wasID))
			logLine(fmt.Sprintf("source %s: %s moved to %s; read from there from now on", wasID, str(was, "repo"), to.repo))
		}
		moved = true
	}
	if !moved {
		return
	}
	if err := u.saveSources(list); err != nil {
		logLine("moving sources: " + err.Error())
		return
	}
	if originsMoved {
		u.saveOrigins()
	}
	u.src = map[string]*runtime{}
	for _, def := range list {
		u.addRuntime(def)
	}
}

// defaultAddedLike: a default source the owner removed: a repository it
// moved to counts as added too (state/default-sources.json).
func (u *updater) defaultAddedLike(old, repo string) {
	file := filepath.Join(u.conf["state_dir"], "default-sources.json")
	d, err := readJSONObj(file)
	if err != nil {
		return
	}
	added := strList(d["added"])
	low := strings.ToLower(repo)
	if !contains(added, old) || contains(added, low) {
		return
	}
	al := make([]any, 0, len(added)+1)
	for _, a := range append(added, low) {
		al = append(al, a)
	}
	_ = writeAtomic(file, toJSONIndent(O{"added": al}, 1)) // asked again at the next start
}

// defaultSourceID: this repository's default sources keep their repos'
// names as ids, as the installers seed them.
func defaultSourceID(repo string) string {
	if _, name, ok := strings.Cut(repo, "/"); ok && name != "" {
		return strings.ToLower(name)
	}
	return repoID(repo)
}

// switchedAlready: store-switch, which this updater does not need: it has
// this repository as its own source already (one installed shows, to be removed).
func (u *updater) switchedAlready(id string) bool {
	return id == storeSwitch && strings.EqualFold(str(u.builtin(), "repo"), "TheoneLT83/mgu-store") && u.installedOf(id, "", false) == nil
}

// readFresh: a network source was read within uplinkReadFreshMs.
func (u *updater) readFresh() bool {
	now := float64(time.Now().UnixMilli())
	for _, def := range u.defs() {
		rt := u.src[str(def, "id")]
		if rt == nil || !rt.reader.isNetwork() || rt.status != "ok" {
			continue
		}
		if at, ok := rt.checkedAt.(float64); ok && now-at < uplinkReadFreshMs {
			return true
		}
	}
	return false
}

func (u *updater) autoUpdateOn() bool {
	if u.autoUpdate == nil {
		on := true
		if d, err := readJSONObj(filepath.Join(u.conf["state_dir"], "auto-update.json")); err == nil {
			on = d["on"] != false
		}
		u.autoUpdate = &on
	}
	return *u.autoUpdate
}

func (u *updater) setAutoUpdate(on bool) any {
	_ = mkdirp(u.conf["state_dir"], 0o755) // the write says why it fails
	if err := writeAtomic(filepath.Join(u.conf["state_dir"], "auto-update.json"), toJSON(O{"on": on})+"\n"); err != nil {
		return "auto-update: " + err.Error()
	}
	u.autoUpdate = &on
	what := "off"
	if on {
		what = "on"
	}
	logLine("automatic updates: " + what)
	u.changed()
	return nil
}

// setLow: what runs now (the fetch child and the deploy tool) at low priority or not.
func (u *updater) setLow(low bool) {
	u.lowPriority = low
	u.fetcher.low.Store(low)
}

// requestNow: an install the owner asked for: what runs and what waits at
// normal priority from now on.
func (u *updater) requestNow(id string) any {
	if u.lowPriority {
		logLine(id + " asked for: the automatic update in progress at normal priority")
	}
	u.setLow(false)
	for _, q := range u.queue {
		delete(q, "background")
	}
	hurry()
	return u.request(id, false)
}

// autoUpdateTick: one automatic update when its time has come (autoGapMs).
func (u *updater) autoUpdateTick() {
	now := float64(time.Now().UnixMilli())
	if !u.autoUpdateOn() || u.busy != nil || len(u.queue) > 0 || u.rebooting || !readLeaseOnline(u.conf) || now-u.autoAt < autoGapMs {
		return
	}
	st := u.state()
	var ups []O
	for _, x := range arr(st["components"]) {
		c := obj(x)
		if c != nil && c["status"] == "update" && !truthy(c["error"]) && !truthy(c["blocked"]) && !truthy(c["queued"]) && c["compat"] != "no" {
			ups = append(ups, c)
		}
	}
	last := func(c O) int {
		switch str(c, "id") {
		case self:
			return 1
		case u.conf["store_app"]:
			return 2
		}
		return 0
	}
	sort.SliceStable(ups, func(i, j int) bool { return last(ups[i]) < last(ups[j]) })
	if len(ups) == 0 {
		return
	}
	c := ups[0]
	id := str(c, "id")
	u.autoAt = now
	logLine(fmt.Sprintf("automatic update: %s %s -> %s", id, jsStr(c["installed"]), jsStr(c["version"])))
	u.background = true
	refused := u.request(id, false)
	u.background = false
	if refused != nil {
		logLine(fmt.Sprintf("automatic update of %s: %s", id, jsStr(refused)))
	}
}

var changelogVersionRe = regexp.MustCompile(`^(\d+\.\d+\.\d+)`)
var changelogBulletRe = regexp.MustCompile(`^\s*[-*]\s+`)

// changelogItems: a CHANGELOG.md's versions ("## x.y.z" sections), newest
// first, at most 15: { title (the version), text (its notes, one
// paragraph), new (newer than installed) }.
func changelogItems(md, installed string) []any {
	items := []any{}
	seen := map[string]bool{}
	secs := regexp.MustCompile(`(?m)^## `).Split(md, -1)
	for _, sec := range secs[1:] {
		head, body, _ := strings.Cut(sec, "\n")
		m := changelogVersionRe.FindStringSubmatch(strings.TrimSpace(head))
		if m == nil || seen[m[1]] || len(items) >= 15 {
			continue
		}
		seen[m[1]] = true
		var parts []string
		for _, l := range strings.Split(body, "\n") {
			if l = strings.TrimSpace(changelogBulletRe.ReplaceAllString(l, "")); l != "" {
				parts = append(parts, l)
			}
		}
		text := jsSlice(strings.ReplaceAll(strings.Join(parts, " "), "`", ""), 600)
		items = append(items, O{"title": m[1], "text": text, "date": "", "rev": "",
			"new": installed != "" && compareVersions(m[1], installed) > 0})
	}
	return items
}

// sharedPaths: the repo's paths a scripted app of a branch source is built
// from: its mgu-repo.json's build.shared, else the build script's top
// folder; none for an app without a script.
func sharedPaths(entry O) []string {
	script := obj(entry["script"])
	if script == nil {
		return nil
	}
	if sh, ok := script["shared"].([]any); ok {
		return strList(sh)
	}
	s := str(script, "python")
	if s == "" {
		s = str(script, "node")
	}
	if top, _, ok := strings.Cut(s, "/"); ok {
		return []string{top}
	}
	return nil
}

type commitInfo struct{ sha, date, title string }

// commits: the newest commits (up to 20) on ref that changed any of paths, newest first.
func (r *githubReader) commits(ref string, paths []string) ([]commitInfo, error) {
	seen := map[string]bool{}
	var out []commitInfo
	for _, p := range paths {
		v, err := r.json(fmt.Sprintf("%s/commits?sha=%s&path=%s&per_page=20", r.repoURL, encodeURIComponent(ref), encodeRel(p)), "commits.json")
		if err != nil {
			return nil, err
		}
		for _, x := range arr(v) {
			c := obj(x)
			cm := obj(c["commit"])
			if c == nil || cm == nil || !isStr(c["sha"]) || seen[str(c, "sha")] {
				continue
			}
			date := str(obj(cm["committer"]), "date")
			if date == "" {
				date = str(obj(cm["author"]), "date")
			}
			if date == "" {
				continue
			}
			seen[str(c, "sha")] = true
			title, _, _ := strings.Cut(jsStr(cm["message"]), "\n")
			out = append(out, commitInfo{sha: str(c, "sha"), date: date, title: jsSlice(title, 200)})
		}
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].date > out[j].date })
	if len(out) > 20 {
		out = out[:20]
	}
	return out, nil
}

// text: a text file of the repo at ref (its default branch without one).
func (r *githubReader) text(rel, ref string) (string, error) {
	if ref == "" {
		ref = "HEAD"
	}
	g, err := r.fileAt(ref, rel, 256<<10, false)
	if err != nil {
		return "", err
	}
	return string(g.data), nil
}

var changelogPathRe = regexp.MustCompile(`^[\w@./-]+\.md$`)

// history: a component's update history for its page, newest first: a repo
// branch's commits that changed its folder (or the shared code it is built
// with), or its CHANGELOG's versions. Each item is { title, text, date, rev,
// new }; new: not in what is installed. Answers through reply.
func (u *updater) history(id string, reply replyFn) any {
	answer := func(f O) { reply(merged(O{"type": "history", "id": id}, f)) }
	r, ok := u.resolved().get(id)
	var rt *runtime
	if ok {
		rt = u.src[jsStr(r.source)]
	}
	gh, isGh := (*githubReader)(nil), false
	if rt != nil {
		gh, isGh = rt.reader.(*githubReader)
	}
	if !isGh {
		answer(O{"status": "none", "items": []any{}})
		return answeredLater
	}
	if !readLeaseOnline(u.conf) {
		answer(O{"status": "offline", "items": []any{}})
		return answeredLater
	}
	e := r.entry
	unit := str(e, "installAs")
	if unit == "" {
		unit = id
	}
	installed := u.installedVersion(unit, str(e, "kind"))
	commit := jsStr(rt.commit)
	if rt.commit == nil {
		commit = ""
	}
	var ask func() ([]any, error)
	if rt.mode == "repo" && str(e, "path") != "" && commit != "" {
		paths := []string{str(e, "path")}
		for _, p := range sharedPaths(e) {
			if p != str(e, "path") {
				paths = append(paths, p)
			}
		}
		origin := obj(u.origins[unit])
		if origin == nil {
			origin = obj(u.origins[id])
		}
		base := ""
		if origin != nil && origin["source"] == r.source {
			base = str(origin, "commit")
		}
		ask = func() ([]any, error) {
			list, err := gh.commits(commit, paths)
			if err != nil {
				return nil, err
			}
			at := -1
			for i, c := range list {
				if base != "" && c.sha == base {
					at = i
					break
				}
			}
			items := make([]any, len(list))
			for i, c := range list {
				items[i] = O{"title": c.title, "text": "", "date": jsSlice(c.date, 10), "rev": jsSlice(c.sha, 7),
					"new": base != "" && (at < 0 || i < at)}
			}
			return items, nil
		}
	} else if cl := str(e, "changelog"); cl != "" && changelogPathRe.MatchString(cl) {
		ask = func() ([]any, error) {
			md, err := gh.text(cl, commit)
			if err != nil {
				return nil, err
			}
			return changelogItems(md, installed), nil
		}
	} else {
		answer(O{"status": "none", "items": []any{}})
		return answeredLater
	}
	go func() {
		defer logPanic("history")
		var items []any
		err := safeCall("history", func() (err error) {
			items, err = ask()
			return err
		})
		u.locked(func() {
			if err != nil {
				logLine(fmt.Sprintf("history %s: %s", id, err.Error()))
				answer(O{"status": "error", "error": err.Error(), "items": []any{}})
			} else {
				answer(O{"status": "ok", "items": items})
			}
		})
	}()
	return answeredLater
}
