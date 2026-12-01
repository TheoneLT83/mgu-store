package main

// The head unit's system clock, set from the internet while the uplink is
// online. The HMI shows the car's time whatever the system clock says, so a
// clock days off goes unnoticed until every HTTPS connection of an app fails
// on its certificate's dates.
//
// Once a lease is up (and every clockEvery after), the service asks
// clockSites for their Date header over HTTPS from the lease address, which
// routes through table 110; its packets carry clockMark, which the uplink's
// firewall lets out next to the allowed uids. Certificates are checked for
// chain and host name, not for their dates (the clock is the question). The
// clock is set only when at least two sites answer, every answer agrees
// within clockAgree, the clock is more than clockOff away and the time is
// past clockFloor. After clockFights corrections within a day (something
// else on the unit sets the clock back), it asks every clockBackoff instead.
// The hardware clock is never written.

import (
	"context"
	"crypto/tls"
	"crypto/x509"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"sort"
	"sync"
	"syscall"
	"time"
)

const (
	clockMark    = 0x6d677563 // "mguc": the firewall lets these out
	clockAgree   = 10 * time.Second
	clockOff     = 60 * time.Second
	clockFights  = 3
	clockTimeout = 15 * time.Second
	// roots Node trusts, written by mgu-updater; added to the system's
	nodeRootsFile = "/run/mgu-updater/node-roots.pem"
)

var (
	clockSites = []string{"www.google.com", "www.cloudflare.com", "www.apple.com"}
	clockFloor = time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	// replaced by tests
	clockFirst     = 5 * time.Second
	clockEvery     = time.Hour
	clockBackoff   = 6 * time.Hour
	clockNow       = time.Now
	clockNewClient = func(l *Lease) (*http.Client, error) { return clockClient(l, clockRoots()) }
	clockSet       = func(t time.Time) error {
		tv := syscall.NsecToTimeval(t.UnixNano())
		return syscall.Settimeofday(&tv)
	}
)

// clockSample is one site's answer: its Date and the local time halfway
// through the request.
type clockSample struct {
	site  string
	date  time.Time
	local time.Time
}

// clockDecide returns the correction to apply (0: none) and why.
func clockDecide(samples []clockSample) (time.Duration, string) {
	if len(samples) < 2 {
		return 0, fmt.Sprintf("%d site(s) answered, 2 needed", len(samples))
	}
	offs := make([]time.Duration, len(samples))
	for i, s := range samples {
		offs[i] = s.date.Sub(s.local)
	}
	sort.Slice(offs, func(i, j int) bool { return offs[i] < offs[j] })
	// a Date has whole seconds: a second more of spread is allowed for that
	if offs[len(offs)-1]-offs[0] > clockAgree+time.Second {
		return 0, fmt.Sprintf("the sites disagree by %s", (offs[len(offs)-1] - offs[0]).Round(time.Second))
	}
	off := offs[len(offs)/2]
	if off > -clockOff && off < clockOff {
		return 0, fmt.Sprintf("the clock is right (%s off)", off.Round(time.Second))
	}
	if clockNow().Add(off).Before(clockFloor) {
		return 0, fmt.Sprintf("the sites' time %s is before %s", clockNow().Add(off).UTC().Format(time.RFC3339), clockFloor.Format("2006-01-02"))
	}
	return off, ""
}

// clockRoots: the system's roots and those mgu-updater found in Node.
func clockRoots() *x509.CertPool {
	pool, err := x509.SystemCertPool()
	if err != nil || pool == nil {
		pool = x509.NewCertPool()
	}
	if b, err := os.ReadFile(nodeRootsFile); err == nil {
		pool.AppendCertsFromPEM(b)
	}
	return pool
}

// clockTLS checks the chain and the host name at a time inside the server
// certificate's validity, so the local clock does not matter.
func clockTLS(roots *x509.CertPool) *tls.Config {
	return &tls.Config{
		InsecureSkipVerify: true, // replaced by VerifyConnection
		VerifyConnection: func(cs tls.ConnectionState) error {
			if len(cs.PeerCertificates) == 0 {
				return errors.New("no certificate")
			}
			leaf := cs.PeerCertificates[0]
			inter := x509.NewCertPool()
			for _, c := range cs.PeerCertificates[1:] {
				inter.AddCert(c)
			}
			_, err := leaf.Verify(x509.VerifyOptions{
				DNSName:       cs.ServerName,
				Roots:         roots,
				Intermediates: inter,
				CurrentTime:   leaf.NotBefore.Add(leaf.NotAfter.Sub(leaf.NotBefore) / 2),
			})
			return err
		},
	}
}

func markControl(network, address string, c syscall.RawConn) error {
	var serr error
	if err := c.Control(func(fd uintptr) {
		serr = syscall.SetsockoptInt(int(fd), syscall.SOL_SOCKET, syscall.SO_MARK, clockMark)
	}); err != nil {
		return err
	}
	return serr
}

// clockClient: HTTPS from the lease address, names resolved by the lease's
// DNS servers, every socket marked.
func clockClient(l *Lease, roots *x509.CertPool) (*http.Client, error) {
	ip := net.ParseIP(l.IP)
	if ip == nil || len(l.DNS) == 0 {
		return nil, errors.New("no lease address or DNS server")
	}
	udp := &net.Dialer{LocalAddr: &net.UDPAddr{IP: ip}, Control: markControl, Timeout: 5 * time.Second}
	next := 0
	res := &net.Resolver{PreferGo: true, Dial: func(ctx context.Context, network, address string) (net.Conn, error) {
		server := l.DNS[next%len(l.DNS)]
		next++
		return udp.DialContext(ctx, "udp", net.JoinHostPort(server, "53"))
	}}
	tcp := &net.Dialer{LocalAddr: &net.TCPAddr{IP: ip}, Control: markControl, Resolver: res, Timeout: 10 * time.Second}
	tr := &http.Transport{
		Proxy: nil,
		DialContext: func(ctx context.Context, network, address string) (net.Conn, error) {
			return tcp.DialContext(ctx, "tcp4", address)
		},
		TLSClientConfig:     clockTLS(roots),
		TLSHandshakeTimeout: 10 * time.Second,
		DisableKeepAlives:   true,
	}
	return &http.Client{Transport: tr, Timeout: clockTimeout,
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}, nil
}

// clockAsk asks every site at once.
func clockAsk(ctx context.Context, c *http.Client, sites []string) ([]clockSample, []string) {
	type answer struct {
		s   clockSample
		err error
	}
	out := make(chan answer, len(sites))
	for _, site := range sites {
		go func(site string) {
			req, _ := http.NewRequestWithContext(ctx, http.MethodHead, "https://"+site+"/", nil)
			t0 := clockNow()
			resp, err := c.Do(req)
			t1 := clockNow()
			if err != nil {
				out <- answer{err: fmt.Errorf("%s: %v", site, err)}
				return
			}
			resp.Body.Close()
			d, err := http.ParseTime(resp.Header.Get("Date"))
			if err != nil {
				out <- answer{err: fmt.Errorf("%s: no Date", site)}
				return
			}
			out <- answer{s: clockSample{site: site, date: d, local: t0.Add(t1.Sub(t0) / 2)}}
		}(site)
	}
	var samples []clockSample
	var errs []string
	for range sites {
		a := <-out
		if a.err != nil {
			errs = append(errs, a.err.Error())
		} else {
			samples = append(samples, a.s)
		}
	}
	return samples, errs
}

// clockSync runs while a lease is up: online() with each lease, offline()
// when it goes.
type clockSync struct {
	mu     sync.Mutex
	key    string
	cancel context.CancelFunc
	fixes  []time.Time // monotonic times of the corrections within a day
}

func newClockSync() *clockSync { return &clockSync{} }

func (c *clockSync) online(l *Lease) {
	if l == nil {
		c.offline()
		return
	}
	key := fmt.Sprint(l.IP, l.DNS)
	c.mu.Lock()
	defer c.mu.Unlock()
	if key == c.key {
		return
	}
	if c.cancel != nil {
		c.cancel()
	}
	ctx, cancel := context.WithCancel(context.Background())
	c.key, c.cancel = key, cancel
	lease := *l
	go c.run(ctx, &lease)
}

func (c *clockSync) offline() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.cancel != nil {
		c.cancel()
	}
	c.key, c.cancel = "", nil
}

func (c *clockSync) run(ctx context.Context, l *Lease) {
	wait := clockFirst
	for {
		select {
		case <-ctx.Done():
			return
		case <-time.After(wait):
		}
		c.once(ctx, l)
		wait = clockEvery
		c.mu.Lock()
		if len(c.fixes) >= clockFights {
			wait = clockBackoff
		}
		c.mu.Unlock()
	}
}

func (c *clockSync) once(ctx context.Context, l *Lease) {
	client, err := clockNewClient(l)
	if err != nil {
		logf("clock: %v", err)
		return
	}
	samples, errs := clockAsk(ctx, client, clockSites)
	if ctx.Err() != nil {
		return
	}
	for _, e := range errs {
		logf("clock: %s", e)
	}
	off, why := clockDecide(samples)
	if off == 0 {
		logf("clock: not set: %s", why)
		return
	}
	was := clockNow()
	if err := clockSet(was.Add(off)); err != nil {
		logf("clock: setting it failed: %v", err)
		return
	}
	logf("clock: set from %s to %s (%d sites agree)", was.UTC().Format(time.RFC3339), was.Add(off).UTC().Format(time.RFC3339), len(samples))
	c.mu.Lock()
	// monotonic readings (time.Since) are not moved by the correction
	now := time.Now()
	kept := c.fixes[:0]
	for _, f := range c.fixes {
		if now.Sub(f) < 24*time.Hour {
			kept = append(kept, f)
		}
	}
	c.fixes = append(kept, now)
	if len(c.fixes) >= clockFights {
		logf("clock: %d corrections within a day (something else sets it back): asking every %s", len(c.fixes), clockBackoff)
	}
	c.mu.Unlock()
}
