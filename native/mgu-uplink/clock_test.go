package main

import (
	"context"
	"crypto/tls"
	"crypto/x509"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"
)

func TestClockDecide(t *testing.T) {
	defer func(f func() time.Time) { clockNow = f }(clockNow)
	now := time.Date(2026, 12, 12, 12, 0, 0, 0, time.UTC)
	clockNow = func() time.Time { return now }
	at := func(off ...time.Duration) []clockSample {
		var s []clockSample
		for _, o := range off {
			s = append(s, clockSample{date: now.Add(o), local: now})
		}
		return s
	}
	day := 24 * time.Hour
	cases := []struct {
		name string
		s    []clockSample
		want time.Duration
		why  string
	}{
		{"one site", at(3 * day), 0, "2 needed"},
		{"right", at(2*time.Second, 0, -time.Second), 0, "right"},
		{"days behind", at(3*day, 3*day+2*time.Second, 3*day+time.Second), 3*day + time.Second, ""},
		{"two of three", at(-5*day, -5*day+time.Second), -5*day + time.Second, ""},
		{"disagree", at(3*day, 3*day+time.Minute), 0, "disagree"},
		{"one far off", at(3*day, 3*day, 0), 0, "disagree"},
		{"before the floor", at(-30*day, -30*day), 0, "before"},
	}
	for _, c := range cases {
		got, why := clockDecide(c.s)
		if got != c.want || !strings.Contains(why, c.why) {
			t.Errorf("%s: got %v %q, want %v %q", c.name, got, why, c.want, c.why)
		}
	}
}

// Three sites on one TLS server: certificates checked whatever the clock
// (the test server's certificate expires in 2084: the clock is set to 2090),
// the clock set by the agreed offset.
func TestClockSync(t *testing.T) {
	defer func(f time.Time) { clockFloor = f }(clockFloor)
	clockFloor = time.Now().Add(-30 * 24 * time.Hour)
	srvDate := time.Now().Add(-4 * 24 * time.Hour).UTC() // the sites say: 4 days ago
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Date", srvDate.Format(http.TimeFormat))
	}))
	defer srv.Close()
	roots := x509.NewCertPool()
	roots.AddCert(srv.Certificate())
	addr := srv.Listener.Addr().String()

	defer func(s []string, f, e time.Duration, n func() time.Time, set func(time.Time) error, nc func(*Lease) (*http.Client, error)) {
		clockSites, clockFirst, clockEvery, clockNow, clockSet, clockNewClient = s, f, e, n, set, nc
	}(clockSites, clockFirst, clockEvery, clockNow, clockSet, clockNewClient)
	clockSites = []string{"example.com", "example.com", "example.com"}
	clockFirst, clockEvery = 10*time.Millisecond, time.Hour
	skew := time.Date(2090, 1, 1, 0, 0, 0, 0, time.UTC).Sub(time.Now())
	clockNow = func() time.Time { return time.Now().Add(skew) }
	var mu sync.Mutex
	var set []time.Time
	clockSet = func(t time.Time) error { mu.Lock(); set = append(set, t); mu.Unlock(); return nil }
	clockNewClient = func(l *Lease) (*http.Client, error) {
		tc := clockTLS(roots)
		return &http.Client{Timeout: 5 * time.Second, Transport: &http.Transport{
			TLSClientConfig: tc,
			DialContext: func(ctx context.Context, n, a string) (net.Conn, error) {
				return (&net.Dialer{}).DialContext(ctx, "tcp", addr)
			},
		}}, nil
	}

	c := newClockSync()
	c.online(&Lease{IP: "10.0.0.2", DNS: []string{"10.0.0.1"}})
	c.online(&Lease{IP: "10.0.0.2", DNS: []string{"10.0.0.1"}}) // the same lease: one run
	deadline := time.Now().Add(5 * time.Second)
	for {
		mu.Lock()
		n := len(set)
		mu.Unlock()
		if n > 0 || time.Now().After(deadline) {
			break
		}
		time.Sleep(10 * time.Millisecond)
	}
	c.offline()
	mu.Lock()
	defer mu.Unlock()
	if len(set) != 1 {
		t.Fatalf("set %d times, want 1", len(set))
	}
	if d := set[0].Sub(srvDate); d < -2*time.Second || d > 2*time.Second {
		t.Errorf("set to %v, want about %v", set[0], srvDate)
	}
}

// A certificate for another name is refused, whatever its dates.
func TestClockTLSName(t *testing.T) {
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	defer srv.Close()
	roots := x509.NewCertPool()
	roots.AddCert(srv.Certificate())
	tc := clockTLS(roots)
	tc.ServerName = "www.google.com"
	conn, err := tls.Dial("tcp", srv.Listener.Addr().String(), tc)
	if err == nil {
		conn.Close()
		t.Fatal("a certificate for another name was taken")
	}
	tc = clockTLS(x509.NewCertPool())
	tc.ServerName = "example.com"
	if conn, err := tls.Dial("tcp", srv.Listener.Addr().String(), tc); err == nil {
		conn.Close()
		t.Fatal("a certificate from no trusted root was taken")
	}
}

func TestClockFirewallMark(t *testing.T) {
	r := nftRuleset([]string{"vethuplink"}, []int{12205}, pageAccess{})
	if !strings.Contains(r, `oifname "vethuplink" meta nfproto ipv4 meta mark 0x6d677563 accept`) {
		t.Errorf("no accept for the clock's mark:\n%s", r)
	}
}
