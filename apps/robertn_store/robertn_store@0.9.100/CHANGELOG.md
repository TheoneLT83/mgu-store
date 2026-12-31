# Changelog

## 0.9.100

- **A Wi-Fi password is typed on the Store's own keyboard** on iDrive 7, in the look of Engine Config's: every symbol, Shift,
  and **Connect** lit once the password is long enough.

## 0.9.99

robertnisipeanu/mgu-store's 0.9.67 (their numbering):
- Keep the sign-in QR code tied to the current address, and limit memory use when icons are missing.

## 0.9.98

- Installed: what waits for a restart is written on two lines beside **Restart now**, not under it.

## 0.9.97

robertnisipeanu/mgu-store's 0.9.66 (their numbering):
- Keep a Wi-Fi tap on the network you chose when the list refreshes. Recover from interrupted scrolling and show the
  result of the latest licence check.

## 0.9.96

robertnisipeanu/mgu-store's 0.9.63 (their numbering), in this Store's look:
- The language fonts install on their own, as Store fonts on the data partition, to save system space. Every language
  still works offline; until they are installed the Store shows English.
- Settings > Storage shows the Data and System partitions, each with its space left, used and reserved space and free
  file slots. Low system space or file slots show a warning on the Store's status line.

robertnisipeanu/mgu-store's 0.9.64 (their numbering):
- Other Stores can no longer take over the updater and leave this Store failing with `forbidden`: the Store guard puts
  it back at the next start of the head unit.

## 0.9.95

robertnisipeanu/mgu-store's 0.9.62 (their numbering):
- Restart head unit, Remove and Undo update say why when they fail, instead of closing with nothing done.

## 0.9.94

robertnisipeanu/mgu-store's 0.9.61 (their numbering), in this Store's look:
- Settings has a Save logs card. It keeps the Store's logs on the head unit, so they survive a restart; download them
  later from the phone page's Logs. The card shows up with an updater that saves logs.

## 0.9.93

- Settings is a page of cards. In the iDrive 7 look, the big card is Sources, which opens the sources on their own page
  with Add source. Next to it are Accounts, Phone access, Network options, USB, System information and Restart head unit.
  Wi-Fi stays in the menu along the bottom.
- The iDrive 8 look follows robertnisipeanu/mgu-store's design: Store, Installed, Sources and Settings down the side, and
  Wi-Fi as Settings' big card.
- System information shows the head unit's processor use, free memory and storage, read while the page is open.

## 0.9.92

robertnisipeanu/mgu-store's 0.9.59 (their numbering), in this Store's look:
- Adding a GitHub source offers Releases, Tags and Branch. Branch opens the repo's branches on their own page, with
  Find branch to narrow a long list.
- Settings has one Network options row for Preferred connection, DNS and Proxy. A proxy error shows on that row.
- Information in Settings is called System information.

## 0.9.91

robertnisipeanu/mgu-store's 0.9.60 (their numbering), in this Store's fonts:
- Names with accented, Cyrillic, Greek or Vietnamese letters, like a Slovak Wi-Fi network, are drawn whole when the
  display language's font doesn't have those letters. They no longer show "?".

## 0.9.90

robertnisipeanu/mgu-store's 0.9.58 (their numbering), in this Store's look:
- Check now in Settings and Check for updates on the widget screen are disabled while the Store checks for updates.

## 0.9.89

robertnisipeanu/mgu-store's 0.9.54 to 0.9.57 (their numbering), in this Store's look:
- Settings shows storage use, remaining file slots and app ID counts with a compatible updater (Storage, its page as
  rows like Information's). The Store warns on its status line when storage or file slots run low or no app IDs are
  free.
- The Store clears the error from a refused Wi-Fi request when the Wi-Fi link changes.
- The funnel beside the filters filters All, Apps and Tools by one or more sources. Update counts and Install all
  updates cover every source.
- Settings → DNS lets you test your connection, choose a provider or enter an IPv4 address with a compatible Internet
  uplink. Network (recommended) restores the network's own servers even while offline.
- Needs mgu-updater 0.8.85.

## 0.9.88

robertnisipeanu/mgu-store's 0.9.53 (their numbering):
- Cancel on the page of an app or tool whose install, update, removal, Undo update or Set up waits; while any wait,
  Installed offers Cancel all beside Install all updates, in Restart now's place (no restart starts while something
  waits). The one that runs goes on. Needs an updater that can cancel (0.8.77); with an older one neither shows.

## 0.9.87

robertnisipeanu/mgu-store's 0.9.52 (their numbering):
- iDrive 8: on the screens the Store shows without the renderer, every row shows its whole state after its name
  (`Apps · 1 update`), in lists too.
- iDrive 8: Add source, Add token, Enter licence code, the proxy and a Wi-Fi password open the head unit's own speller
  on the screens the Store shows without the renderer.

## 0.9.86

robertnisipeanu/mgu-store's 0.9.51 with this repository's 0.9.85:
- Wi-Fi and Preferred connection on the screens the Store shows without the renderer: join a network (on iDrive 7 a
  secured one's password in the head unit's speller), Use Wi-Fi, Allow 5 GHz, Scan, the preferred connection and
  Phone over USB, so the head unit can get online to install or repair the renderer.

## 0.9.85

robertnisipeanu/mgu-store's "Store opens fast" (#420) with this repository's 0.9.84:
- Opens on a tap even when the head unit starts it slowly: it tells the head unit it has started sooner, and opens its
  first screen itself once "Loading app..." has gone (after this repository's retries of the first tap).
- With a renderer that decodes pictures, the first screen shows the apps' icons at once.
- Opens faster: the first screen comes before anything else the Store sends the head unit, each of its other screens
  gets ready when it first opens, and the check for updates it starts on opening stays light.

## 0.9.84

robertnisipeanu/mgu-store's offers and licence codes: apps a source sells show on Store as Not owned (Pending while
the source gives a status), each with its page: Scan to buy over a QR code, and Enter licence code. An https source's
page lists its licence codes, each removable, and Add licence code.

## 0.9.83

- Settings: Storage (free space for installs) and Head unit load (processor and free memory), next to Phone access
  and USB, read while Settings is shown.

## 0.9.82

- The iDrive 7 look matches the apps': lit tabs and choices, the picked card swept in the selection colour, thin edges
  and small corners, names as written, line icons for tools, buttons with the labels' letter spacing.
- Installed (full screen): each part under its own title with its count (Needs attention 5, Up to date 4).
- Loading history: grey bars where its lines will be, a light passing over them, in place of the words.
- A touch on a button or card lights it while held; on letting go, or a push of the controller, a ring spreads from it
  and fades.
- Dragging a card list: its scroll bar stays as drawn.

## 0.9.81

robertnisipeanu/mgu-store's 0.9.46 and part of its 0.9.47 with this repository's 0.9.80: Add source takes a catalog
address without `https://`; only the app icons in view are decoded and kept, the screen's drawing buffers are reused,
and the Store's timing log runs only while the Store is shown.

## 0.9.80

Installed (iDrive 7 look): Install all updates stays on while an automatic update runs, for the updates not queued
yet, all at full speed; each card of an update shows its versions (2.7.1 > 2.7.2), also while it waits or runs; the
queue reaches the panel's foot while no restart waits. The running row's spinner turns smoothly.

## 0.9.79

Settings has Automatic updates (on unless turned off): the updater installs updates by itself, one at a time and at a
low priority so the iDrive stays quick, driving or not; Install or Update all puts it back to full speed at once.
The iDrive 7 look's Installed page: while updates run, their progress takes the counts' place, so the line no longer
runs under the Online pill. A failure's code is no longer INSTALL for an error that names the head unit.

The full-screen iDrive 7 look: the Store page's status line starts after the Online pill as drawn, so a longer word
(Checking, or a translation) no longer runs into it.

The iDrive controller: Back from the Store's top page by a left tilt no longer stops on an error, and a tilt counts once as
it starts, held or not (one handler for it, as the Store had two).

## 0.9.78

- A press or a controller turn the Store acts on is said to the renderer even where the picture stays as it was (a
  greyed-out button, the card already picked), so the renderer no longer takes the Store for deaf to input and hands
  touch and the controller to the HMI for 10 s.
- The full-screen iDrive 7 look: Installed's cards as close together as the Store page's, each part named by a tab on
  its first card; the queue in the order it installs (the updater's own update and the Store's last); the panels'
  words and the queue's rows larger; Install at the panel's foot where there is no Remove; the status line right after
  Online, smaller rather than cut where Restart now takes room.

## 0.9.77

robertnisipeanu/mgu-store's 0.9.44 and 0.9.45 with this repository's 0.9.76:
- While the updater is installing or has installs waiting, the list stays on screen when it restarts.
- The Store asks the updater for the catalog texts of its display language only and for download progress on its own, which keeps its memory use lower during installs.

## 0.9.76

A page that stays as it is sends the renderer no frames, only a sign each second that the Store is running, so the
renderer does no drawing for it meanwhile (robertnisipeanu/mgu-store's, with mgu-render 0.6.33; an older renderer
takes the sign as nothing new).

## 0.9.75

An app whose source was removed names that source's repo (robertnisipeanu/mgu-store's 0.9.43, with updater 0.8.59).

## 0.9.74

The full-screen iDrive 7 look bigger: the Store and Installed pages' cards in two columns, taller and closer together,
with larger names, icons and buttons, and larger words in their panels; the controller's ring around a card fits it. What's new fills the panel down to the buttons, with Full changelog in its
corner: a source's newest changes, one a line, or a release's notes, cut inside the box. It is asked for once a card has stayed
in the panel 1.5 s, not while an install or a check runs, and kept for the rest of the session.

## 0.9.73

The full-screen iDrive 7 look laid out anew. The Store page lists apps and tools as cards in three columns under
All / Apps / Tools pills with their counts, each card with its source, version and size and its state as a button
(Install, Update, a download's %, Waiting, Failed with the failure's code, Installed, Restart pending); a panel on the
right shows the picked card, the first one until one is tapped: its icon, version, size, description, what's new in
its newest version, Full changelog, and its Install or Update button, with a failure's code or being offline just
above it in the progress bar's place. The Installed page splits the installed ones into Needs attention and Up to
date, with a panel for Check for updates, Online, Install all updates, the queue of installs running and waiting,
and, only while one needs it, a Restart to finish box with Restart now. A component's page shows a failure's code
above Try again and its reason in full on the left. Wi-Fi and Settings use the same plain panels.

## 0.9.72

The iDrive 7 look made newer, its pages and what they do as they were: the page tabs have a short line under the one
shown, All / Apps / Tools is one bar with the chosen part filled, Online is a pill with a dot, and buttons have rounded
corners, filled in their colour when they are the main one. Each app on the Store page is a card, its state (Update,
Downloading, Waiting, Failed, Installed) a coloured chip, a download a bar along the card's top; the Installed page's
rows are rounded cards, a downloading row's progress along its bottom. The Installed page shows every install or
update running and waiting as one bar ("Updating 2 of 3 · DOOM · 42 %"). Pages that scroll show their scroll bar on
the right, its track and where the view is on it.

## 0.9.71

The Store page opens on All, apps and head-unit tools together.

## 0.9.70

Settings has no Share usage statistics row or page: the Store sends no usage statistics.

## 0.9.69

robertnisipeanu/mgu-store's Store 0.9.42: Settings has Share usage statistics, the updater's daily anonymous ping on
or off, with a page that says what is sent. It shows with an updater that sends them (mgu-updater 0.8.56).

## 0.9.68

robertnisipeanu/mgu-store's Store change: Restart now, Restart head unit and the confirm step's Restart are greyed
out while an install, update or removal runs or waits, and can be pressed again once nothing is left. The renderer
client it carries knows NV12 video frames.

## 0.9.67

robertnisipeanu/mgu-store's comment change: no change on screen.

## 0.9.66

- While an install runs, the Store draws at most 15 frames a second, leaving the CPU to the install, and tells the
  renderer it is busy: touches on a screen slow to change no longer hand touch and the controller to the iDrive
  (mgu-render 0.6.29; an older renderer ignores it).

## 0.9.65

robertnisipeanu/mgu-store's unreleased Store change: no change on screen; the renderer client it carries can hold
only some parts of the iDrive controller (mgu-render 0.6.27).

## 0.9.64

robertnisipeanu/mgu-store's 0.9.40 with this repository's Store: in safe mode, the drawn start screen has Leave safe
mode in Restart now's place.

## 0.9.63

On iDrive 7, the Store draws its own pages, with Wi-Fi and the preferred connection, on a screen of the HMI's shape with
fewer pixels too (an MGU retrofitted to an NBT Evo display, 1440x540): laid out for 1920x720 and scaled to the screen.
A screen of another shape keeps the HMI screens.

## 0.9.62

On iDrive 7, the Store draws its own pages only on the 1920x720 screen the HMI is laid out for, as the idrive7-apps do; on
another one (an MGU retrofitted to an NBT Evo display) it shows its HMI screens, which fit any screen.

## 0.9.61

robertnisipeanu/mgu-store's 0.9.39 with this repository's Store: while the deploy tool's safe mode keeps our tools off
(after repeated failed starts of the head unit), the start screen says Safe mode and has Leave safe mode.

## 0.9.60

robertnisipeanu/mgu-store's 0.9.36/0.9.37 with this repository's Store: tilting the controller right or down moves the
focus to the nearest item that way (with the controller gate, up and left too; left with nothing further goes back a
page). Requires the deploy tool released with it (0.8.15).

## 0.9.59

robertnisipeanu/mgu-store's 0.9.34/0.9.35 with this repository's Store: a Remove the updater refuses says why on the
component's page, such as *Needed by Cluster functions* when another installed app needs it.

## 0.9.58

robertnisipeanu/mgu-store's 0.9.33 with this repository's Store: text with ‘ ’ “ ” or a no-break space (an iPhone
hotspot named Alex’s iPhone) shows plain quotes and a space where the font has no glyph for them, not "?".

## 0.9.57

robertnisipeanu/mgu-store's 0.9.31/0.9.32 with this repository's Store: the checked time shows in the head
unit's time zone (the clock offset read from the cluster, KombiIF statusShowTimeDate), not the PC's.

## 0.9.56

robertnisipeanu/mgu-store's 0.9.30 with this repository's Store: Settings' Access has **Preferred connection**
(after Accounts, with an uplink that has Wi-Fi), and its page has **Phone over USB** (mgu-uplink 0.7.7): off, the
uplink leaves a phone plugged in over USB alone. The Wi-Fi page's Preferred button is that row now. Requires
mgu-updater 0.8.35, which relays the switch.

## 0.9.55

The Wi-Fi page takes the controller as a tab does: the menu first, then the page's rows and buttons, Back last.
Turning left from its first row reaches the menu, and turning right from the menu its rows.

## 0.9.54

robertnisipeanu/mgu-store's 0.9.29 with this repository's Store: the tile keeps the name and icon the app manager
gives it, also after the manager stops the Store; a test checks the Store never sets them.

## 0.9.53

robertnisipeanu/mgu-store's 0.9.28 with this repository's Store: a tool whose install step waits after a firmware
update (mgu-updater 0.8.33's `needsSetup`) shows **Needs setup**, and its page has **Set up**, which runs the step; a
press on its row on the widget screens does the same, and after a Set up that failed, Try again sets it up again.
Both in every language.

## 0.9.52

- The menu: Store, Installed, **Wi-Fi** and Settings. Wi-Fi opens the Wi-Fi page (a scan starts, as before), back
  returns to the tab shown.
- **USB** is in Settings' Access, its row naming the sticks and how many of their packages are new; it opens the
  stick's page, with a back button. Settings' menu item counts those packages.
- Access shows a bar at its right edge while it holds more rows than show, saying where the rows shown are; on the
  iDrive 8 look its rows have a list's height (they were squeezed to fit).

## 0.9.51

- What cannot be installed (Not installable, Not for this head unit) is at
  the end of the Store's grid, after what is installed.
- A component's page shows why it cannot be installed in full, wrapped over
  as many lines as it takes, as it does every other note in its panel.

## 0.9.50

robertnisipeanu/mgu-store's 0.9.25 to 0.9.27 with this repository's Store:

- The status line says **Restart head unit to install apps** while the
  deploy tool holds app changes until the next start (mgu-updater 0.8.30's
  `mainappGuard`), and **Restart head unit to show** an app whose tile an
  install that restarted the app manager left hidden (`tileHidden`), in
  every language, after any install or restart error.

- On the Wi-Fi page, **Allow 5 GHz** has the note `May cause CarPlay
  issues` under it, and the button that switches Wi-Fi on or off reads as an
  action in every language (Romanian `Activează Wi-Fi` / `Dezactivează
  Wi-Fi`). Clearer words on the Wi-Fi page in Finnish, Japanese, Polish,
  Romanian and Slovenian.

- The Wi-Fi page has **Allow 5 GHz** (mgu-uplink 0.7.6), off by default:
  the uplink then joins a network seen on 2.4 GHz there only, which keeps
  5 GHz to wireless CarPlay and Android Auto. Joined on 5 GHz to a network
  without 2.4 GHz, the page says `This network is 5 GHz only: CarPlay
  audio may drop`, or for an iPhone's hotspot `On the iPhone, turn on
  Maximize Compatibility`. Requires mgu-updater 0.8.30, which relays the
  setting.

## 0.9.49

robertnisipeanu/mgu-store's 0.9.24 with this repository's Store.

While wireless CarPlay or Android Auto keeps the uplink from searching for
its Wi-Fi networks by itself (mgu-uplink 0.7.5), Settings' Wi-Fi row and
the Wi-Fi page say `Paused for wireless CarPlay` (or Android Auto). Scan
and the networks work as before.

While Wi-Fi is joined and the uplink reads the access point's frequency
(mgu-uplink 0.7.5's `wifi.freq`), Settings' Wi-Fi row and the joined
network's row on the Wi-Fi page add its band: `Online · <network> ·
5 GHz`, `· 2.4 GHz`. Without it they are as before.

## 0.9.48

robertnisipeanu/mgu-store's 0.9.23 with this repository's Store: Settings has **Proxy** (Off, or the proxy's address) beside Wi-Fi and
Accounts: its page turns the proxy downloads go through on or off and
sets its address (`http://host:port` or `socks5://host:port`, with a user
name and password if it takes them), checked before it is saved. Shown
with mgu-updater 0.8.28 or newer.

## 0.9.47

- Installed shows Online, Offline or Checking after its title, before the app and tool counts, as Store does, in either look.
- A tap that starts the Store opens it: when the HMI still refuses the Store's screen right after starting it (INVALID_UUID / INVALID_COMPONENTID), the Store asks again, 0.8 s apart, up to 6 times, instead of needing a second tap.

## 0.9.46

robertnisipeanu/mgu-store's 0.9.22 with this repository's Store: **Update all** asks for the Store's own update last, so the Store stays open and shows the other updates until its own one closes it.

## 0.9.45

- A confirm step has Cancel on the left and its action on the right, Cancel focused first: the controller turned right goes from Cancel to the action, as on the screen.
- A controller push held a moment (short, then long) presses once: it no longer presses the first button of the page it opened as well (an app waiting for a restart: its Restart head unit, which opened the restart step by itself). A push within 350 ms of a page opening presses nothing on it.

## 0.9.44

robertnisipeanu/mgu-store's 0.9.19 to 0.9.21 with this repository's Store:

- The Store, its tile name and the catalog's titles and descriptions are in every display language the head unit offers, both looks alike; Arabic, Hebrew and Thai show on the tile and the widget screens, the drawn screens stay English in those three. Each language's letters come from its own font file (fonts/), loaded only while that language is in use.
- Tiles and rows show who an app or tool comes from: its repo's owner, a catalog's host or a USB stick's label (`owner/repo` where one owner's two repos list the same name); a page shows the full `owner/repo`.
- Removing an app lists, in its confirm step, the tools only that app uses (mgu-updater 0.8.25 or newer names them), with Remove all, which removes the app and then those tools.
- An empty USB tab says No USB stick.

## 0.9.43

robertnisipeanu/mgu-store's 0.9.18 with this repository's Store: while an installed app or tool waits for a restart, Store and Installed show Restart now, which opens the confirm step of Settings' Restart head unit. On Installed it sits right of Install all updates (or Check for updates); on Store, left of the filters. The confirm step's Restart is disabled while the updater cannot restart the unit.

## 0.9.42

robertnisipeanu/mgu-store's 0.9.17 with this repository's Store: an installed app or tool that does not work until it is set up again (after a firmware update) shows `Not working`, and its page says why.

## 0.9.41

From robertnisipeanu/mgu-store's 0.9.16. Restart head unit carries the updater's secret, which
mgu-updater 0.8.15 asks for once this Store is installed. A restart the updater refuses shows why and when
one is possible.

## 0.9.40

From robertnisipeanu/mgu-store's 0.9.15. An error shows in full. A component's page has its failure above the
description, wrapped over as many lines as it takes. On iDrive 7's widget
screens the status line and a source's error wrap over up to four rows.
GitHub's rate limit reads `GitHub limit reached. Try later or sign in.`

## 0.9.39

Undo update on the page of an app or tool the updater can take back to its
version before, after a confirm step. Each connection to the updater says
which Store version this is, so a Store update that does not start goes
back by itself (robertnisipeanu/mgu-store 0.9.14). Needs mgu-updater 0.8.8.

## 0.9.38

The Store no longer stays on its plain widget screens after an app install. The install restarts the app manager, which
closes the Store's screen for a moment, and the renderer took the Store's picture off screen meanwhile: after 6 s the
Store went to its widget screens until it was restarted. A picture that was on screen and then taken away now gives the
widget screens only for now: the drawn screens come back when the install or removal ends, or on their own after 30, 60
and 120 s. A picture that never showed (an HMI build that does not put it on screen) still gives the widget screens until
the Store restarts.

## 0.9.37

- Merged robertnisipeanu/mgu-store's Store 0.9.12 and 0.9.13:
  - Installed lists what runs or waits on first (downloading, an update, queued, failed, restart pending), each part in the catalog's order; a row's place is held while the focus is on it and through a drag.
  - The Store follows the head unit's display language, with Simplified Chinese (src/i18n.js, src/locales.js from locales/*.json; Noto Sans SC, src/font_chinese.js). Text a family's font cannot draw uses the language's font; the iDrive 7 look (Ubuntu condensed) and iDrive 8 look (Inter) are kept.

## 0.9.36

iDrive 7: a changelog's installed version is at the title row's right end (it was drawn over the title).

## 0.9.35

- Settings > Internet: Wi-Fi first, with its steps (the phone's hotspot on, Scan on the Wi-Fi page, the phone's
  network and its password), then iPhone, Android phone and USB LTE stick; the USB network adapter card is gone.
- iDrive 7 full screen: the HMI's bright line under its clock and status icons is covered by the header's dim edge,
  which runs the whole width, as in the idrive7-apps.

## 0.9.34

The Store asks for 60 frames a second, as upstream 0.9.11 (mgu-render's fps.robertn_store can set another). Merged with robertnisipeanu/mgu-store #52-#56.

## 0.9.33

iDrive 7 full screen: the header is as compact as the idrive7-apps' (smaller tabs) and ends before the HMI's notification arrow, which with the status icons stays in view and can be tapped.

## 0.9.32

iDrive 7 full screen: the header tabs (Store, Installed, USB, Settings) can be tapped; a tap there went to the HMI, which closed the Store's screen.

## 0.9.31

iDrive 7 full screen: the HMI's clock and status icons show at the title strip's right end again (the page's background covered them: the screens lost the strip's setting on the way to the drawing).

## 0.9.30

Check for updates with no internet and no USB stick: the button says No internet for a moment.

## 0.9.29

Installed: Install all updates (n) when there are updates, else Check for updates, which looks for new ones (as Settings' Check now).

## 0.9.28

The controller gate's logo drew with a call the renderer's recorder does not have: the tool grid stopped with an error and its tiles did not open.

## 0.9.27

- iDrive 7 (the renderer's own layer): the Store takes the whole screen right of the HMI's back arrow column, as the
  idrive7-apps do: its pages (Store, Installed, USB, Settings) are header tabs after its name in the HMI's title strip,
  and the bar along the bottom is gone. The HMI's status icons and back arrow stay in view.
- Dragging a list or grid showed the iDrive 8 look under the iDrive 7 look: the drag's frames are made from the look shown.
- The Store page lists what is not on the car first.
- The head-unit tools have logos of their own (renderer, updater, deploy tool, Python, network, privacy, controller
  gate, CarPlay multitouch) in place of their first letter.
- USB without a stick says USB not connected.
- Settings: Wi-Fi, Internet, Accounts, Phone access and the new Information all in view; Information shows the head
  unit and the version of everything installed (it had a line under the access rows).
- Settings > Internet: the four ways to connect the car as cards with their logos (USB LTE stick, USB network
  adapter, Android phone, iPhone).

## 0.9.26

iDrive 7: the Store page's tiles keep their name and status line above the next row: the icon is sized to
leave them room (it ran into the next row's icon).

## 0.9.25

Opening or leaving a page of the drawn screens, and the HMI's BACK, keep
the page on screen while the HMI changes its state: with mgu-render 0.6.0
the Store tells the renderer of each page change, and the renderer shows the
new page over the HMI's box for that moment, which the HMI leaves black. An
HMI popup over the page hides it at once. An older renderer shows the
black moment. (robertnisipeanu/mgu-store 0.9.12, pull request #47.)

## 0.9.24

Dragging a list or grid moves its rows without building the page again:
the page without them and the rows around the ones shown are drawn once
and kept by the renderer, and each drag frame places the rows, which takes
a fraction of a millisecond in place of a whole page build. They are drawn
ahead once a page with a scrolling list has stayed for 0.3 s, kept from one
swipe to the next while the page shows the same, and dropped while the
Store is hidden. Another page ends a drag, and its first frame waits up to
0.1 s for its pictures, so a page is shown whole. The rows stop on
whole pixels, where a press then finds them. A new state from the updater
or a picture decoded during a drag waits for its release (pictures redraw
the cached rows); a state the page shows already builds nothing. While mgu-render's
stats-log is on, the Store's line also splits its builds into model and
layout and counts the drag frames, and each step of its frames and touches
goes to `/dev/shm/robertn_store-trace.log` beside mgu-render's trace. (robertnisipeanu/mgu-store 0.9.11, pull requests #44-#46.)

## 0.9.23

The controller pushed up, down, left or right moves the focus to the nearest item that way; pushed left with nothing there goes back a page, or out of the Store from its top page.

## 0.9.22

The Installed page's Update chip only says an update is there: the row opens the app's page, whose button updates it (Update all updates them all).

## 0.9.21

An app or tool's page: its version opens its changelog, every entry of its update history in full (each version with all its notes, or each commit with its date), newest first, scrolled by a finger or the controller.

## 0.9.20

The tile keeps the name and icon the app manager gave it at install: the Store no longer sets its text at start, which the HMI at times showed as no name at all.

## 0.9.19

While mgu-render's stats-log (`/run/mgu-render/stats-log`) exists, the
Store logs once a second the frames it built and sent, their times, the
touch events and its CPU (robertnisipeanu/mgu-store 0.9.10).

## 0.9.18

- The tile's name is in every language the head unit may use (the English texts, as the idrive7-apps apps ship them): with only en_GB the name was sometimes missing from the app list.
- iDrive 7: the Store page's tiles are bigger, four a row with a part-shown row under them, and the page scrolls on.

## 0.9.17

The controller moving or pressing on the top page counts as that page having the HMI's focus again: after another app was updated in place, the HMI did not say the page had its focus back, and the drawn picture stayed hidden behind the page's empty rows.

## 0.9.16

The widget screens also take over when the renderer takes the Store's picture off screen later while the Store still asks for it (it showed for a minute, then left the empty host page).

## 0.9.15

When the renderer has been asked to show the Store for 6 s and never says its picture is on screen (an HMI build where it stays hidden), the Store goes on with its widget screens until it restarts, instead of leaving the empty host page up.

## 0.9.14

The drawn screens' HMI host states carry no labels: when the Store opens or closes, the HMI shows that state for a moment before the renderer's picture is over it (layer mode) and after it has gone, and it showed the page's names (Store, Installed, USB, Settings, All, Apps) as a list.

## 0.9.13

From robertnisipeanu/mgu-store's 0.9.9. Dragging a list builds the drawn frame only when the renderer asks for the
next one (its TICK), not on every finger move while the renderer still has
the frame before.

## 0.9.12

From robertnisipeanu/mgu-store's 0.9.8.

An app install queued for the next start (iDrive 8: MainApp takes the
app only then) shows `Restart pending` instead of Install or Update
again, on its tile, its row and the Installed tab, and is not counted
as an update; its page offers Restart head unit. Before, a first
install showed Install once it finished (with mgu-updater 0.8.3 the
updater reports it pending), and a press installed it a second time. An
app whose removal is queued shows `Restart pending` too.

With mgu-updater 0.8.3: a queued first install can be removed, which
drops it from the queue; an app whose removal is queued for the next
start offers no Remove again. A change the last start failed to apply
shows as Failed with the reason (the updater's error): Try again repeats
what failed, the removal or the install, and an install that failed can
also be cleared with Remove.

## 0.9.11

From robertnisipeanu/mgu-store's 0.9.7: an installed tool's page shows what the tool says is wrong (the updater's
`problem`, mgu-updater 0.8.2): the Renderer's `In-page drawing unavailable:
<reason>` when it could not make its HMI page template (mgu-render 0.4.1).

## 0.9.10

Updates show the version number, not a commit: "Update to 1.2.0", Available 1.2.0. A new build of the installed version reads "1.2.0 · new build" on Installed. The app page has no commit chip, and its history rows show the date.

## 0.9.9

An app's or tool's page lists its update history under the description, newest first: for an app from a repository's branch, the commits that changed it, with their date and commit; for this Store's own components, their changelog's versions with their notes. What the installed one does not have yet is marked New. With an updater before 0.8.1 the list says No history.

## 0.9.8

From robertnisipeanu/mgu-store's 0.9.5 and 0.9.6.

Wi-Fi and the preferred connection, on the drawn screens (from IterioDev
App Manager 2.0.6 Wi-Fi pages): Settings has Wi-Fi with its state while
the uplink reports its Wi-Fi (mgu-uplink 0.7.0, through mgu-updater
0.8.0; without them the Store is as before). Its page lists the networks (the
one joined, the latest scan's, saved ones out of range) with their
state and signal; a press joins a saved or open network, or asks a
secured one's password: on iDrive 8 the keyboard page with word keys
and symbols, Connect from 8 to 63 characters; on iDrive 7 the HMI's
speller. Forget (with a confirm step), Use Wi-Fi / Don't use Wi-Fi, Scan (also when the
page opens), and the preferred connection: Automatic, Wi-Fi, USB or
Phone, tried first with the others as fallbacks. Wi-Fi the car itself
uses shows as Unavailable, with the reason. A password goes to the updater
only and is not logged. The keyboard page's text box can have a caption,
and its Enter key a minimum length.

Typing works on iDrive 8: while the renderer draws the Store, Add source
and Add token open a page with the text and an on-screen keyboard (from
IterioDev App Manager 2.0.6 keyboard): digits, letters with Shift,
`. / - _ :`, `https://`, `github.com/` and `.com`, Delete and OK, typed
by touch, one character per tap. A token shows only its last four
characters. OK takes the text as the speller's OK does; BACK or a tab
leaves the page and sends nothing. The keyboard also has word keys with
a symbols page (`#+=` / `abc`) holding every printable ASCII symbol, for
text that needs them. iDrive 7 and the widget screens keep the HMI's
speller.

## 0.9.7

From robertnisipeanu/mgu-store's 0.9.4: touch scrolling of the Store's grids and lists follows the finger and stops wherever it is let go, a row part way out of view included; a part-shown tile or row takes a tap on its shown part. The controller scrolls the focused item fully into view.

## 0.9.6

Plain > instead of the arrow the iDrive 7 font lacks (it showed as a box): "No internet: Settings > Internet ...", the phone tethering steps, and the version change on Installed.

## 0.9.5

The Installed page lists the apps and tools that have an update first.

## 0.9.4

Each Store and USB tile names its source under the title: the repo's
name, owner/repo where two sources share a repo name, a catalog's host.
Installed rows name it after the version. The tile icons are a little
smaller to make room for the line. The app page's title is the app's
name alone; its `from …` line names the source. The status line and
*Remove?* name the source of an app another source lists under the
same title, as in `Downloading 42 % · DOOM (idrive7-apps)`.

## 0.9.3

Two looks, picked in Settings (iDrive 7 | iDrive 8; without a pick, the
head unit's own). iDrive 7 is the look of the idrive7-apps: the menu as
their button bar along the bottom, their header tabs, panels with the M
stripe, badges and bar buttons, the online state after the title, the
Ubuntu font. iDrive 8 is the App Manager's.

Settings has an Internet page: whether the car is online, and how to
connect it (a USB LTE stick, a USB network adapter, Android USB
tethering, an iPhone's Personal Hotspot, or apps from a USB stick).
Offline, the Store's top line points to it.

A tile icon in the idrive7-apps style (a shopping bag with the M stripe),
also shown for the Store in its own lists.

## 0.9.2

The Store lists only what is for this head unit: an app or tool for the
other iDrive only no longer shows on the Store, Apps, Tools and USB lists,
unless it is installed, so it can still be removed.

## 0.9.1

On iDrive 8 the Store has its tile and opens, drawn by the renderer; touch,
the controller and BACK work, going back one page at a time. Needs
mgu-deploy 0.5.1, which gives it its tile, and mgu-render 0.3.1.

## 0.9.0

Add source offers what a GitHub repository has. After `owner/repo` (or a
repo's github.com address) is typed, the updater is asked what the repo
has (`source-probe`), and a page lists only that: Releases if it has a
release, Tags if it has an x.y.z tag, and its branches, main and master
first, then the default branch, then the rest. A press adds the repo on
it, under the name as GitHub spells it. A repo with only one of these is added on it with no page, and
one with none (no release, tag or branch a channel takes) without a channel, as typed; a
`/tree/<branch>` address adds that branch at once. A repo no account
reaches gets Sign in with GitHub and Add token on its page, and is asked
about again once an account is added. Offline, a spent GitHub rate limit or
another failure, or no answer from the updater within 30 s or its going
away, shows on the Sources status line, or on the page with Try again.
Add token's status shows on the page only for an Add token pressed there. The page opens only once the HMI has given the focus back from the
speller. Requires mgu-updater 0.7.0; with an older updater the repo is
added as typed.

Each source's component of an id is its own tile and row (mgu-updater
0.7.0): two repositories' Doom are two, each named with its source. A
component's page follows its row when an install gives the row another id,
and shows `Id <id>` when it installs under another id than its source's. An
installed component without an origin shows no source.

## 0.8.2

Add source adds what is typed at once: `owner/repo`, or a repo's address
on github.com (`https://` or not, `.git`, a trailing slash; `/tree/<branch>`
reads that branch), is a GitHub source the updater reads on its releases,
or its default branch when it has none; any other https address is a
catalog. The updater's refusal shows on the Sources status line. Accounts
has Add token: a GitHub token typed in the speller, with `Checking token`,
the account it added, or the refusal on the page's status line.

## 0.8.1

On iDrive 7 the drawn screens are laid out for the renderer's box itself
(1796 x 632 in the page, 1790 x 638 as a layer) at full size: a one-row
header (title, status, filters, online state), small margins, three rows
of tiles, larger text, list rows and buttons, and nothing at the box's
edges. Settings' versions line wraps onto a second line, so every installed
renderer shows. iDrive 8 is unchanged.

## 0.8.0

A component providing what another installed tool provides installs
beside it, as any other: no Replace step (renderers run side by side,
mgu-render 0.2.0). Settings names every installed renderer. The drawn
screens connect to mgu-render's own socket, and to the community one when
nothing listens there. Needs mgu-updater 0.6.0.

## 0.7.1

An app another source's app holds the id of shows `Id <id>` on its page:
the id it installs under (mgu-updater 0.5.3). A package that cannot
install beside it says `Not installable` and why, with nothing to press.

## 0.7.0

The Store's screens are drawn by mgu-render: IterioDev's App Manager 2
(side menu Store, Installed, USB, Settings; a grid of tiles with package
pictures or letter tiles, states and badges; a component's page with
Installed and Available; confirm sheets), on iDrive 7 and iDrive 8, with
the controller (a ring on the drawn page: the HMI's focus over hidden
buttons, or FrontCCU's dial and push inside the page template) and touch. The widget screens show whenever the renderer is not
there, and the Store moves between the two as it comes and goes. A
component providing what another installed tool provides asks Replace?
and installs with replace. Package pictures and authors show where the
updater gives them. Sign in with GitHub shows while the updater
offers it, and a private source a sign-in does not reach shows the GitHub
App's install page as a QR code. The sign-in page has Cancel first, so the
QR code stays in view; a removed source's page closes once the confirm
step has given it back the focus. An iDrive 8 widget layout. Needs
mgu-updater 0.4.0, mgu-deploy 0.3.0 and mgu-render 0.1.1.

## 0.6.0

The package ships no entry point of its own: the build supplies
`javascript/runner.js` from the SDK donor's package, so the Store needs
mgu-deploy 0.2.4 or later to build on the head unit.

A version the updater marks as not for this head unit shows `Not for this
head unit`, is not counted as an update, and a press does not install it.

## 0.5.0

Accounts are the updater's tokens, not a source's: Sources has an
**Accounts** row, whose page lists each account with the sources it reads
(`2 sources`, `Unused`, `Rejected`); pressing one opens *Remove account?*
with its name and sources, and **Sign in with GitHub** adds one. The updater
reads each source with whichever account reaches it: a source's row shows
that account (or `Sign in` when none does), and a source's page has no
sign-in of its own. Needs mgu-updater 0.3.0.

## 0.4.1

With no updater to reach and none run since the Store was installed (no
secret in its data folder: the state the install kit leaves until the head
unit's next start), the status line reads `Restart the head unit to finish
setup`; `Updater not running` once the updater has run.

## 0.4.0

The Store lists the components of every source the updater reads. Sources
lists each source with its status; a source's page shows its channel,
account and component count, signs in with GitHub (a QR code of the
sign-in page with the code beside it) and removes the source after a
confirm step. Add source opens the HMI's speller for owner/repo or an https
address; a GitHub repo then gets its channel: Releases, Tags or Branch.
Phone access turns the updater's phone page on or off and shows its access
URL, which the updater leaves in the app's data folder, as a QR code. A
component the catalog marks `uninstallable` is removed from its row after a
confirm step. Privileged
requests carry the secret the updater leaves in the app's data folder. A
branch's new commit at the same version shows as `Update <revision>`, and a
build on the unit as `Building`.

## 0.3.2

Restart head unit on the start screen restarts the head unit through the
Node State Manager, by mgu-updater (0.1.4 or later), after a confirm step.
The status line no longer says apps restart while an app installs.

## 0.3.1

The Apps and Head-unit tools lists show every component of the catalog,
however many there are.

## 0.3.0

The start screen has the status line, Check for updates and the running
install's progress; Apps and Head-unit tools each open their own list.

## 0.2.0

The app's id is `robertn_store`: the car's own provisioning has a section
named `store` that does not allow it.

## 0.1.2

A row with an update or install available shows it even while a restart
is pending.

## 0.1.1

A row shows "Checking" while the updater checks a newly installed
head-unit tool.

## 0.1.0

The Store: one row per app and head-unit tool in the published catalog, with
its state (installed version, update available, not installed) and the
progress of the running install. Pressing a row installs or updates it
through mgu-updater (native/mgu-updater), which does the download and the
install; the app only shows its state and sends the request.
