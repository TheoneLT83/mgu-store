package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestChangelogItems(t *testing.T) {
	md := "# Changelog\n\n## 1.2.0\n\n- Adds `x`.\n- Fixes y.\n\n## 1.1.0 (2026-01-01)\n\n* Older.\n\n## 1.1.0\n\n- Duplicate.\n\n## notes\n"
	items := changelogItems(md, "1.1.0")
	if len(items) != 2 {
		t.Fatalf("items: %v", items)
	}
	a, b := obj(items[0]), obj(items[1])
	if a["title"] != "1.2.0" || a["text"] != "Adds x. Fixes y." || a["new"] != true {
		t.Errorf("first: %v", a)
	}
	if b["title"] != "1.1.0" || b["text"] != "Older." || b["new"] != false {
		t.Errorf("second: %v", b)
	}
}

func TestDefaultSourceID(t *testing.T) {
	for repo, want := range map[string]string{"TheoneLT83/Cluster-apps": "cluster-apps", "hexlay/idrive7-system-monitor": "idrive7-system-monitor"} {
		if got := defaultSourceID(repo); got != want {
			t.Errorf("%s: %s", repo, got)
		}
	}
}

func TestSharedPaths(t *testing.T) {
	if got := sharedPaths(O{"script": O{"python": "build/make.py"}}); len(got) != 1 || got[0] != "build" {
		t.Errorf("top folder: %v", got)
	}
	if got := sharedPaths(O{"script": O{"node": "x.js", "shared": []any{"lib", "common"}}}); len(got) != 2 {
		t.Errorf("shared: %v", got)
	}
	if got := sharedPaths(O{}); got != nil {
		t.Errorf("none: %v", got)
	}
}

func TestDefaultAddedLike(t *testing.T) {
	dir := t.TempDir()
	u := &updater{conf: map[string]string{"state_dir": dir}}
	file := filepath.Join(dir, "default-sources.json")
	if err := os.WriteFile(file, []byte(`{"added":["robertnisipeanu/idrive-apps"]}`), 0o644); err != nil {
		t.Fatal(err)
	}
	u.defaultAddedLike("robertnisipeanu/idrive-apps", "TheoneLT83/Cluster-apps")
	d, err := readJSONObj(file)
	if err != nil || !contains(strList(d["added"]), "theonelt83/cluster-apps") {
		t.Errorf("added: %v %v", d, err)
	}
}
