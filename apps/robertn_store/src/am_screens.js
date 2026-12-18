'use strict';
/**
 * The Store's renderer screens, in iDrive 8 design pixels (2880 x 960; the
 * Store scales them into iDrive 8's box, src/store_compact.js lays the same
 * screens out for iDrive 7's). store,
 * app, confirm (the sheet), installed, usb and settings are IterioDev's App
 * Manager 2 screens (mgu-app-store apps/oap-appmanager/renderer/screens.json
 * @ 4d5f508, the HMI UI builder's export of projects/app-manager.json) with the Store's labels; source, offer, pick, accounts, login, phone,
 * type (his Add repository page's text box and keyboard), wifi (his App Manager 2.0.6's Wi-Fi page), prefer, changelog, dns, proxy and storage are the Store's
 * own in the same frame. Each element is drawn by am_gpu.js; src/store_ui.js gives their values.
 */
const SCREENS = {
 "design": {
  "w": 2880,
  "h": 960
 },
 "screens": [
  {
   "name": "store",
   "kind": "gpu",
   "title": "App Manager",
   "theme": "m_tricolour",
   "bg": "theme",
   "bgArea": "app",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "",
      "sel": 0
     }
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 138,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "Store",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "subtitle",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 227,
     "w": 1300,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "restartNow",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 936,
     "y": 134,
     "w": 540,
     "h": 84,
     "opts": {
      "text": "Restart now",
      "vicon": "refresh",
      "style": "primary",
      "size": 34,
      "color": "#3d9bff",
      "hidden": true,
      "shift": {}
     },
     "onTap": "event:restartNow"
    },
    {
     "name": "safeModeOff",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 936,
     "y": 134,
     "w": 540,
     "h": 84,
     "opts": {
      "text": "Leave safe mode",
      "vicon": "unlock",
      "style": "primary",
      "size": 34,
      "color": "#3d9bff",
      "hidden": true
     },
     "onTap": "event:safeModeOff"
    },
    {
     "name": "filter",
     "rtype": "gpu",
     "gpu": "tabs",
     "x": 1500,
     "y": 140,
     "w": 760,
     "h": 92,
     "opts": {
      "items": "All,Apps,Tools",
      "sel": 0,
      "style": "joined",
      "size": 34
     }
    },
    {
     "name": "sourceFilter",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2293,
     "y": 130,
     "w": 126,
     "h": 111,
     "opts": {
      "text": "",
      "style": "funnel",
      "size": 56
     },
     "onTap": "event:sourceFilter"
    },
    {
     "name": "online",
     "rtype": "gpu",
     "gpu": "chips",
     "x": 2430,
     "y": 146,
     "w": 410,
     "h": 84,
     "opts": {
      "items": "",
      "align": "right",
      "fit": true
     }
    },
    {
     "name": "grid",
     "rtype": "gpu",
     "gpu": "appGrid",
     "x": 460,
     "y": 292,
     "w": 2380,
     "h": 548,
     "opts": {
      "items": "",
      "cols": 5,
      "tileH": 274,
      "empty": ""
     }
    }
   ],
   "entry": true
  },
  {
   "name": "app",
   "kind": "gpu",
   "title": "App Manager",
   "theme": "m_tricolour",
   "bg": "theme",
   "bgArea": "app",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "icon",
     "rtype": "gpu",
     "gpu": "appIcon",
     "x": 630,
     "y": 150,
     "w": 300,
     "h": 300,
     "opts": {
      "vicon": "gauge",
      "colors": "#ff4b55,#a8101c",
      "badge": "update"
     }
    },
    {
     "name": "name",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1000,
     "y": 161,
     "w": 1200,
     "h": 120,
     "opts": {
      "text": "",
      "size": 96,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "author",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1004,
     "y": 272,
     "w": 1100,
     "h": 50,
     "opts": {
      "text": "",
      "size": 40,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "facts",
     "rtype": "gpu",
     "gpu": "chips",
     "x": 1000,
     "y": 352,
     "w": 1080,
     "h": 68,
     "opts": {
      "items": ""
     }
    },
    {
     "name": "desc",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 470,
     "w": 1560,
     "h": 104,
     "opts": {
      "text": "",
      "size": 40,
      "wrap": true,
      "color": "text"
     }
    },
    {
     "name": "history",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 480,
     "y": 590,
     "w": 1560,
     "h": 132,
     "opts": {
      "items": [],
      "rowH": 108,
      "empty": ""
     }
    },
    {
     "name": "panel",
     "rtype": "gpu",
     "gpu": "rect",
     "x": 2100,
     "y": 136,
     "w": 740,
     "h": 700,
     "opts": {
      "color": "panelTop",
      "radius": 28
     }
    },
    {
     "name": "instLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 187,
     "w": 340,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "instValue",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 239,
     "w": 340,
     "h": 80,
     "opts": {
      "text": "",
      "size": 64,
      "font": "num",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "availLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2500,
     "y": 187,
     "w": 300,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "availValue",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2500,
     "y": 239,
     "w": 300,
     "h": 80,
     "opts": {
      "text": "",
      "size": 64,
      "font": "num",
      "align": "left",
      "color": "#3d9bff"
     }
    },
    {
     "name": "notes",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 350,
     "w": 660,
     "h": 200,
     "opts": {
      "text": "",
      "size": 32,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    },
    {
     "name": "progress",
     "rtype": "gpu",
     "gpu": "progress",
     "x": 2140,
     "y": 560,
     "w": 660,
     "h": 124,
     "opts": {
      "label": "Downloading",
      "right": "42 %",
      "sub": "0.8 of 2.0 MB",
      "value": 42,
      "percent": false,
      "size": 34,
      "hidden": true
     }
    },
    {
     "name": "primary",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2140,
     "y": 562,
     "w": 660,
     "h": 120,
     "opts": {
      "text": "",
      "vicon": "arrowDown",
      "style": "primary",
      "color": "#3d9bff"
     },
     "onTap": "event:primary"
    },
    {
     "name": "secondary",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2140,
     "y": 702,
     "w": 660,
     "h": 106,
     "opts": {
      "text": "",
      "vicon": "trash",
      "style": "outline"
     },
     "onTap": "event:secondary"
    },
    {
     "name": "problem",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 730,
     "w": 1560,
     "h": 90,
     "opts": {
      "text": "",
      "size": 36,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    }
   ]
  },
  {
   "name": "confirm",
   "kind": "gpu",
   "title": "App Manager",
   "theme": "m_tricolour",
   "bg": "theme",
   "bgArea": "app",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "",
      "sel": 0
     }
    },
    {
     "name": "sheet",
     "rtype": "gpu",
     "gpu": "sheet",
     "x": 900,
     "y": 250,
     "w": 1500,
     "h": 520,
     "opts": {}
    },
    {
     "name": "icon",
     "rtype": "gpu",
     "gpu": "appIcon",
     "x": 960,
     "y": 310,
     "w": 150,
     "h": 150,
     "opts": {
      "vicon": "gauge",
      "colors": "#ff4b55,#a8101c"
     }
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1150,
     "y": 290,
     "w": 1200,
     "h": 70,
     "opts": {
      "text": "",
      "size": 56,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "text",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1150,
     "y": 362,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "",
      "size": 36,
      "font": "label",
      "align": "left",
      "color": "dim",
      "wrap": true
     }
    },
    {
     "name": "also",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 1150,
     "y": 466,
     "w": 1190,
     "h": 80,
     "opts": {
      "text": "Remove all",
      "vicon": "trash",
      "style": "outline",
      "size": 32,
      "hidden": true
     },
     "onTap": "event:also"
    },
    {
     "name": "now",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 1660,
     "y": 560,
     "w": 680,
     "h": 130,
     "opts": {
      "text": "Restart now",
      "vicon": "refresh",
      "style": "primary",
      "color": "#3d9bff"
     },
     "onTap": "event:restartNow"
    },
    {
     "name": "later",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 960,
     "y": 560,
     "w": 680,
     "h": 130,
     "opts": {
      "text": "At the next start",
      "vicon": "clock",
      "style": "outline"
     },
     "onTap": "event:later"
    },
    {
     "name": "note",
     "rtype": "gpu",
     "gpu": "text",
     "x": 960,
     "y": 716,
     "w": 1380,
     "h": 38,
     "opts": {
      "text": "",
      "size": 30,
      "font": "label",
      "align": "center",
      "color": "dim"
     }
    }
   ]
  },
  {
   "name": "installed",
   "kind": "gpu",
   "title": "App Manager",
   "theme": "m_tricolour",
   "bg": "theme",
   "bgArea": "app",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "",
      "sel": 1
     }
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 138,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "Installed",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "online",
     "rtype": "gpu",
     "gpu": "chips",
     "x": 800,
     "y": 140,
     "w": 360,
     "h": 80,
     "opts": {
      "items": "",
      "align": "left",
      "after": "title"
     }
    },
    {
     "name": "subtitle",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 227,
     "w": 1300,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "updateAll",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2300,
     "y": 140,
     "w": 540,
     "h": 100,
     "opts": {
      "text": "",
      "vicon": "arrowDown",
      "style": "primary",
      "color": "#3d9bff"
     },
     "onTap": "event:updateAll"
    },
    {
     "name": "restartNow",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2300,
     "y": 140,
     "w": 540,
     "h": 100,
     "opts": {
      "text": "Restart now",
      "vicon": "refresh",
      "style": "primary",
      "size": 34,
      "color": "#3d9bff",
      "hidden": true,
      "shift": {
       "updateAll": [
        -564,
        0
       ],
       "subtitle": [
        0,
        -70
       ]
      }
     },
     "onTap": "event:restartNow"
    },
    {
     "name": "appsLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 292,
     "w": 400,
     "h": 38,
     "opts": {
      "text": "APPS",
      "size": 30,
      "font": "bold",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "apps",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 480,
     "y": 336,
     "w": 1280,
     "h": 480,
     "opts": {
      "items": "",
      "rowH": 120,
      "empty": "No apps installed"
     }
    },
    {
     "name": "svcLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1840,
     "y": 292,
     "w": 600,
     "h": 38,
     "opts": {
      "text": "HEAD-UNIT TOOLS",
      "size": 30,
      "font": "bold",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "services",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 1840,
     "y": 336,
     "w": 1000,
     "h": 480,
     "opts": {
      "items": "",
      "rowH": 150
     }
    }
   ]
  },
  {
   "name": "usb",
   "kind": "gpu",
   "title": "App Manager",
   "theme": "m_tricolour",
   "bg": "theme",
   "bgArea": "app",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "",
      "sel": 2
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "USB",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "subtitle",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 227,
     "w": 1300,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "grid",
     "rtype": "gpu",
     "gpu": "appGrid",
     "x": 460,
     "y": 292,
     "w": 2380,
     "h": 548,
     "opts": {
      "items": "",
      "cols": 5,
      "tileH": 274,
      "empty": ""
     }
    }
   ]
  },
  {
   "name": "settings",
   "kind": "gpu",
   "title": "App Manager",
   "theme": "m_tricolour",
   "bg": "theme",
   "bgArea": "app",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "",
      "sel": 3
     }
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 138,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "Settings",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "look",
     "rtype": "gpu",
     "gpu": "tabs",
     "x": 2080,
     "y": 140,
     "w": 760,
     "h": 92,
     "opts": {
      "items": "iDrive 7,iDrive 8",
      "sel": 0,
      "style": "joined",
      "size": 34
     }
    },
    {
     "name": "reposLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 292,
     "w": 600,
     "h": 38,
     "opts": {
      "text": "SOURCES",
      "size": 30,
      "font": "bold",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "repos",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 480,
     "y": 336,
     "w": 1260,
     "h": 390,
     "opts": {
      "items": "",
      "rowH": 130
     }
    },
    {
     "name": "addRepo",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 736,
     "w": 1260,
     "h": 94,
     "opts": {
      "text": "Add source",
      "vicon": "plus",
      "style": "tinted",
      "color": "#3d9bff"
     },
     "onTap": "event:addRepo"
    },
    {
     "name": "connPanel",
     "rtype": "gpu",
     "gpu": "rect",
     "x": 1840,
     "y": 336,
     "w": 1000,
     "h": 494,
     "opts": {
      "color": "panelTop",
      "radius": 28
     }
    },
    {
     "name": "connLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1880,
     "y": 368,
     "w": 600,
     "h": 38,
     "opts": {
      "text": "ACCESS",
      "size": 30,
      "font": "bold",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "access",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 1880,
     "y": 412,
     "w": 920,
     "h": 360,
     "opts": {
      "items": [],
      "rowH": 120,
      "scrollbar": true
     }
    },
    {
     "name": "unit",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2293,
     "y": 374,
     "w": 507,
     "h": 30,
     "opts": {
      "text": "",
      "size": 22,
      "font": "bold",
      "align": "right",
      "color": "text"
     }
    },
    {
     "name": "versions",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1880,
     "y": 341,
     "w": 920,
     "h": 28,
     "opts": {
      "text": "",
      "size": 22,
      "font": "label",
      "align": "right",
      "color": "dim"
     }
    },
    {
     "name": "checkNow",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 1880,
     "y": 764,
     "w": 440,
     "h": 56,
     "opts": {
      "text": "Check now",
      "vicon": "refresh",
      "style": "outline",
      "size": 26
     },
     "onTap": "event:checkNow"
    },
    {
     "name": "restart",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2340,
     "y": 764,
     "w": 460,
     "h": 56,
     "opts": {
      "text": "Restart head unit",
      "vicon": "refresh",
      "style": "outline",
      "size": 26
     },
     "onTap": "event:restart"
    },
    {
     "name": "note",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 227,
     "w": 1300,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "#ffb020"
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "source",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "icon",
     "rtype": "gpu",
     "gpu": "appIcon",
     "x": 630,
     "y": 150,
     "w": 220,
     "h": 220,
     "opts": {
      "vicon": "lock",
      "kind": "service",
      "colors": "#3a4352,#232a35"
     }
    },
    {
     "name": "name",
     "rtype": "gpu",
     "gpu": "text",
     "x": 900,
     "y": 161,
     "w": 1200,
     "h": 110,
     "opts": {
      "text": "",
      "size": 80,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "state",
     "rtype": "gpu",
     "gpu": "text",
     "x": 904,
     "y": 262,
     "w": 1100,
     "h": 50,
     "opts": {
      "text": "",
      "size": 40,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "facts",
     "rtype": "gpu",
     "gpu": "chips",
     "x": 900,
     "y": 340,
     "w": 1180,
     "h": 68,
     "opts": {
      "items": []
     }
    },
    {
     "name": "desc",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 470,
     "w": 1560,
     "h": 300,
     "opts": {
      "text": "",
      "size": 40,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    },
    {
     "name": "panel",
     "rtype": "gpu",
     "gpu": "rect",
     "x": 2100,
     "y": 136,
     "w": 740,
     "h": 700,
     "opts": {
      "color": "panelTop",
      "radius": 28
     }
    },
    {
     "name": "appLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 180,
     "w": 660,
     "h": 48,
     "opts": {
      "text": "Install on GitHub",
      "size": 38,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "appQr",
     "rtype": "gpu",
     "gpu": "qr",
     "x": 2240,
     "y": 250,
     "w": 460,
     "h": 460,
     "opts": {
      "text": ""
     }
    },
    {
     "name": "appUrl",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 730,
     "w": 660,
     "h": 36,
     "opts": {
      "text": "",
      "size": 26,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "codes",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 2120,
     "y": 160,
     "w": 700,
     "h": 480,
     "opts": {
      "items": [],
      "rowH": 120,
      "empty": ""
     }
    },
    {
     "name": "codeNote",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 652,
     "w": 660,
     "h": 60,
     "opts": {
      "text": "",
      "size": 30,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    },
    {
     "name": "addCode",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2140,
     "y": 724,
     "w": 660,
     "h": 96,
     "opts": {
      "text": "Add licence code",
      "vicon": "plus",
      "style": "outline",
      "hidden": true
     },
     "onTap": "event:addCode"
    },
    {
     "name": "remove",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 720,
     "w": 520,
     "h": 106,
     "opts": {
      "text": "Remove",
      "vicon": "trash",
      "style": "outline"
     },
     "onTap": "event:remove"
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "offer",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nUSB, usb\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "icon",
     "rtype": "gpu",
     "gpu": "appIcon",
     "x": 630,
     "y": 150,
     "w": 300,
     "h": 300,
     "opts": {
      "vicon": "",
      "colors": "#3a4352,#232a35"
     }
    },
    {
     "name": "name",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1000,
     "y": 161,
     "w": 1060,
     "h": 120,
     "opts": {
      "text": "",
      "size": 96,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "author",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1004,
     "y": 272,
     "w": 1060,
     "h": 50,
     "opts": {
      "text": "",
      "size": 40,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "facts",
     "rtype": "gpu",
     "gpu": "chips",
     "x": 1000,
     "y": 352,
     "w": 1060,
     "h": 68,
     "opts": {
      "items": []
     }
    },
    {
     "name": "desc",
     "rtype": "gpu",
     "gpu": "text",
     "x": 480,
     "y": 470,
     "w": 1560,
     "h": 250,
     "opts": {
      "text": "",
      "size": 40,
      "font": "label",
      "align": "left",
      "color": "text",
      "wrap": true
     }
    },
    {
     "name": "panel",
     "rtype": "gpu",
     "gpu": "rect",
     "x": 2100,
     "y": 136,
     "w": 740,
     "h": 700,
     "opts": {
      "color": "panelTop",
      "radius": 28
     }
    },
    {
     "name": "qrLabel",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 152,
     "w": 660,
     "h": 48,
     "opts": {
      "text": "",
      "size": 36,
      "font": "bold",
      "align": "center",
      "color": "text"
     }
    },
    {
     "name": "qr",
     "rtype": "gpu",
     "gpu": "qr",
     "x": 2260,
     "y": 210,
     "w": 420,
     "h": 420,
     "opts": {
      "text": ""
     }
    },
    {
     "name": "note",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 646,
     "w": 660,
     "h": 60,
     "opts": {
      "text": "",
      "size": 30,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    },
    {
     "name": "code",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2140,
     "y": 714,
     "w": 660,
     "h": 106,
     "opts": {
      "text": "Enter licence code",
      "vicon": "plus",
      "style": "primary",
      "color": "#3d9bff"
     },
     "onTap": "event:code"
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 560,
     "w": 660,
     "h": 128,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "text",
      "wrap": true
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "accounts",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "Accounts",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 227,
     "w": 1600,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "list",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 292,
     "w": 1500,
     "h": 400,
     "opts": {
      "items": [],
      "rowH": 120,
      "empty": "None"
     }
    },
    {
     "name": "signIn",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 610,
     "y": 724,
     "w": 760,
     "h": 106,
     "opts": {
      "text": "Sign in with GitHub",
      "vicon": "plus",
      "style": "primary",
      "color": "#3d9bff"
     },
     "onTap": "event:signIn"
    },
    {
     "name": "addToken",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 1400,
     "y": 724,
     "w": 560,
     "h": 106,
     "opts": {
      "text": "Add token",
      "vicon": "plus",
      "style": "outline"
     },
     "onTap": "event:addToken"
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "changelog",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1800,
     "h": 90,
     "opts": {
      "text": "Changelog",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 227,
     "w": 1800,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "list",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 292,
     "w": 2150,
     "h": 560,
     "opts": {
      "items": [],
      "rowH": 70,
      "empty": ""
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "pick",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1600,
     "h": 90,
     "opts": {
      "text": "",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 227,
     "w": 1600,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "list",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 292,
     "w": 1500,
     "h": 400,
     "opts": {
      "items": [],
      "rowH": 120,
      "empty": ""
     }
    },
    {
     "name": "signIn",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 610,
     "y": 724,
     "w": 760,
     "h": 106,
     "opts": {
      "text": "Sign in with GitHub",
      "vicon": "plus",
      "style": "primary",
      "color": "#3d9bff"
     },
     "onTap": "event:signIn"
    },
    {
     "name": "addToken",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 1400,
     "y": 724,
     "w": 560,
     "h": 106,
     "opts": {
      "text": "Add token",
      "vicon": "plus",
      "style": "outline"
     },
     "onTap": "event:addToken"
    },
    {
     "name": "retry",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 610,
     "y": 724,
     "w": 560,
     "h": 106,
     "opts": {
      "text": "Try again",
      "vicon": "refresh",
      "style": "outline"
     },
     "onTap": "event:retry"
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "login",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1600,
     "h": 90,
     "opts": {
      "text": "Sign in with GitHub",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "qr",
     "rtype": "gpu",
     "gpu": "qr",
     "x": 610,
     "y": 290,
     "w": 520,
     "h": 520,
     "opts": {
      "text": ""
     }
    },
    {
     "name": "code",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1220,
     "y": 330,
     "w": 1400,
     "h": 140,
     "opts": {
      "text": "",
      "size": 120,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "url",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1224,
     "y": 500,
     "w": 1400,
     "h": 50,
     "opts": {
      "text": "",
      "size": 40,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1224,
     "y": 580,
     "w": 1400,
     "h": 50,
     "opts": {
      "text": "",
      "size": 38,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "cancel",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 1220,
     "y": 700,
     "w": 520,
     "h": 106,
     "opts": {
      "text": "Cancel",
      "style": "outline"
     },
     "onTap": "event:cancel"
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "phone",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1200,
     "h": 90,
     "opts": {
      "text": "Phone access",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "toggleRow",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 292,
     "w": 1100,
     "h": 120,
     "opts": {
      "items": [],
      "rowH": 120
     }
    },
    {
     "name": "url",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 450,
     "w": 1100,
     "h": 200,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim",
      "wrap": true
     }
    },
    {
     "name": "error",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 680,
     "w": 1100,
     "h": 120,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    },
    {
     "name": "qr",
     "rtype": "gpu",
     "gpu": "qr",
     "x": 1900,
     "y": 220,
     "w": 600,
     "h": 600,
     "opts": {
      "text": ""
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "internet",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    { "name": "nav", "rtype": "gpu", "gpu": "sideNav", "x": 126, "y": 114, "w": 300, "h": 726,
      "opts": { "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear", "sel": 3 } },
    { "name": "back", "rtype": "gpu", "gpu": "vbutton", "x": 480, "y": 138, "w": 96, "h": 96,
      "opts": { "text": "", "vicon": "back", "style": "round", "color": "#f4f7fb" }, "onTap": "event:back" },
    { "name": "title", "rtype": "gpu", "gpu": "text", "x": 610, "y": 138, "w": 1200, "h": 90,
      "opts": { "text": "Internet", "size": 72, "font": "bold", "align": "left", "color": "text" } },
    { "name": "status", "rtype": "gpu", "gpu": "text", "x": 610, "y": 260, "w": 2100, "h": 60,
      "opts": { "text": "", "size": 44, "font": "bold", "align": "left", "color": "text" } },
    { "name": "steps", "rtype": "gpu", "gpu": "text", "x": 610, "y": 340, "w": 2140, "h": 500,
      "opts": { "text": "", "size": 34, "font": "label", "align": "left", "color": "text", "wrap": true } }
   ]
  },
  {
   "kind": "gpu",
   "name": "type",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 2200,
     "h": 90,
     "opts": {
      "text": "",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "field",
     "rtype": "gpu",
     "gpu": "field",
     "x": 480,
     "y": 258,
     "w": 2360,
     "h": 96,
     "opts": {
      "text": "",
      "caret": true,
      "focus": true,
      "size": 40
     }
    },
    {
     "name": "keyboard",
     "rtype": "gpu",
     "gpu": "keyboard",
     "x": 480,
     "y": 372,
     "w": 2360,
     "h": 462,
     "opts": {
      "shift": false
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "wifi",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 800,
     "h": 90,
     "opts": {
      "text": "Wi-Fi",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "subtitle",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 227,
     "w": 1400,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "allow5",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 480,
     "y": 292,
     "w": 1560,
     "h": 108,
     "opts": {
      "items": [],
      "rowH": 108
     }
    },
    {
     "name": "networks",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 480,
     "y": 412,
     "w": 1560,
     "h": 420,
     "opts": {
      "items": [],
      "rowH": 108,
      "empty": ""
     }
    },
    {
     "name": "panel",
     "rtype": "gpu",
     "gpu": "rect",
     "x": 2100,
     "y": 136,
     "w": 740,
     "h": 700,
     "opts": {
      "color": "panelTop",
      "radius": 28
     }
    },
    {
     "name": "icon",
     "rtype": "gpu",
     "gpu": "appIcon",
     "x": 2140,
     "y": 176,
     "w": 120,
     "h": 120,
     "opts": {
      "vicon": "wifi",
      "kind": "service",
      "colors": "#7a808a,#3a3f47"
     }
    },
    {
     "name": "state",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2290,
     "y": 192,
     "w": 510,
     "h": 48,
     "opts": {
      "text": "",
      "size": 38,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "info",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2290,
     "y": 248,
     "w": 510,
     "h": 40,
     "opts": {
      "text": "",
      "size": 30,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "note",
     "rtype": "gpu",
     "gpu": "text",
     "x": 2140,
     "y": 336,
     "w": 660,
     "h": 130,
     "opts": {
      "text": "",
      "size": 32,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    },
    {
     "name": "power",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2140,
     "y": 496,
     "w": 660,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "wifi",
      "style": "outline"
     },
     "onTap": "event:power"
    },
    {
     "name": "scan",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 2140,
     "y": 608,
     "w": 660,
     "h": 96,
     "opts": {
      "text": "Scan",
      "vicon": "refresh",
      "style": "outline"
     },
     "onTap": "event:scan"
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "prefer",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1600,
     "h": 90,
     "opts": {
      "text": "Preferred connection",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 227,
     "w": 1600,
     "h": 43,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "list",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 292,
     "w": 1500,
     "h": 432,
     "opts": {
      "items": [],
      "rowH": 108,
      "empty": ""
     }
    },
    {
     "name": "usbPhone",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 732,
     "w": 1500,
     "h": 108,
     "opts": {
      "items": [],
      "rowH": 108,
      "empty": ""
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "dns",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nUSB, usb\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1600,
     "h": 90,
     "opts": {
      "text": "DNS",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 940,
     "y": 170,
     "w": 1700,
     "h": 48,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "rows",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 244,
     "w": 1500,
     "h": 600,
     "opts": {
      "items": [],
      "rowH": 100,
      "empty": ""
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "proxy",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nWi-Fi, wifi\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1600,
     "h": 90,
     "opts": {
      "text": "Proxy",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "rows",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 292,
     "w": 1500,
     "h": 240,
     "opts": {
      "items": [],
      "rowH": 120,
      "empty": ""
     }
    },
    {
     "name": "error",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 570,
     "w": 1500,
     "h": 160,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "#ffb020",
      "wrap": true
     }
    }
   ]
  },
  {
   "kind": "gpu",
   "name": "storage",
   "theme": "m_tricolour",
   "bg": "theme",
   "components": [
    {
     "name": "nav",
     "rtype": "gpu",
     "gpu": "sideNav",
     "x": 126,
     "y": 114,
     "w": 300,
     "h": 726,
     "opts": {
      "items": "Store, grid\nInstalled, check\nUSB, usb\nSettings, gear",
      "sel": 0
     }
    },
    {
     "name": "back",
     "rtype": "gpu",
     "gpu": "vbutton",
     "x": 480,
     "y": 138,
     "w": 96,
     "h": 96,
     "opts": {
      "text": "",
      "vicon": "back",
      "style": "round",
      "color": "#f4f7fb"
     },
     "onTap": "event:back"
    },
    {
     "name": "title",
     "rtype": "gpu",
     "gpu": "text",
     "x": 610,
     "y": 138,
     "w": 1600,
     "h": 90,
     "opts": {
      "text": "Storage",
      "size": 72,
      "font": "bold",
      "align": "left",
      "color": "text"
     }
    },
    {
     "name": "status",
     "rtype": "gpu",
     "gpu": "text",
     "x": 1000,
     "y": 170,
     "w": 1640,
     "h": 48,
     "opts": {
      "text": "",
      "size": 34,
      "font": "label",
      "align": "left",
      "color": "dim"
     }
    },
    {
     "name": "list",
     "rtype": "gpu",
     "gpu": "appList",
     "x": 610,
     "y": 244,
     "w": 1500,
     "h": 600,
     "opts": {
      "items": [],
      "rowH": 100,
      "empty": ""
     }
    }
   ]
  }
 ]
};

/* Settings: the access list over the head-unit lines (System information has them), rows of a list's height, scrolled, its bar
 * saying where; Internet: the ways as cards, its note
 * under them; System information: changelog's page; Network options: storage's; a repo's branches: its page's title and list, Find branch in its status's place. */
(function () {
    const by = (n) => SCREENS.screens.find((x) => x.name === n);
    const comp = (st, n) => st.components.find((c) => c.name === n);
    const set = by('settings');
    const access = comp(set, 'access'), check = comp(set, 'checkNow');
    access.h = check.y - 30 - access.y;
    access.opts.rowH = 104;
    set.components = set.components.filter((c) => c.name !== 'unit' && c.name !== 'versions');
    const net = by('internet');
    const steps = comp(net, 'steps');
    net.components.splice(net.components.indexOf(steps), 0, { name: 'ways', rtype: 'gpu', gpu: 'ways', x: steps.x, y: steps.y,
        w: steps.w, h: steps.h - 90, opts: { items: [] } });
    Object.assign(steps, { y: steps.y + steps.h - 70, h: 60 });
    const info = JSON.parse(JSON.stringify(by('changelog')));
    info.name = 'information';
    comp(info, 'nav').opts.sel = 3;
    SCREENS.screens.push(info);
    const network = JSON.parse(JSON.stringify(by('storage')));
    network.name = 'network';
    network.components = network.components.filter((c) => c.name !== 'status');
    SCREENS.screens.push(network);
    const branches = JSON.parse(JSON.stringify(by('pick')));
    branches.name = 'branches';
    const status = comp(branches, 'status'), list = comp(branches, 'list');
    branches.components = branches.components.filter((c) => ['signIn', 'addToken', 'retry', 'status'].indexOf(c.name) < 0);
    branches.components.push({ name: 'search', rtype: 'gpu', gpu: 'vbutton', x: list.x + list.w - 600, y: status.y - 70, w: 600, h: 100,
        opts: { text: 'Find branch', vicon: 'search', style: 'outline' }, onTap: 'event:search' });
    comp(branches, 'title').w = list.x + list.w - 600 - 40 - comp(branches, 'title').x;
    Object.assign(list, { y: status.y + 50, h: list.h + 132 });
    SCREENS.screens.push(branches);
}());

/* Settings as cards: the hero (Wi-Fi or Internet; the iDrive 7 look: Sources) over Accounts and Phone access side by side and Network options on the
 * left; USB, Storage, Automatic updates, System information and Restart head unit down the right (store_frame.js spreads
 * those shown over the column); the look and Check now in the header. Sources: its own tab, the sources as rows, Add
 * source in the header. */
(function () {
    const by = (n) => SCREENS.screens.find((x) => x.name === n);
    const set = by('settings');
    const keep = (n) => set.components.find((c) => c.name === n);
    const nav = keep('nav'), title = keep('title'), note = keep('note');
    const gpu = (name, kind, x, y, w, h, opts, tap) => Object.assign({ name, rtype: 'gpu', gpu: kind, x, y, w, h, opts }, tap ? { onTap: tap } : {});
    const card = (name, x, y, w, h, size) => gpu(name, 'vbutton', x, y, w, h, { text: '', vicon: '', style: 'setting', size: size || 40, subSize: 31 },
        `event:${name}`);
    const X = 480, R = 2840, TOP = 268, B = 830, GAP = 24, body = B - TOP;
    const leftW = Math.round((R - X) * 0.54), rx = X + leftW + GAP, rw = R - rx;
    const heroH = Math.round((body - 2 * GAP) * 0.43), shortH = Math.round((body - 2 * GAP) * 0.3), halfW = (leftW - GAP) / 2;
    const rowH = Math.floor((body - 5 * GAP) / 6);
    set.components = [nav, title, Object.assign({}, note, { w: 1000 }),
        gpu('look', 'tabs', 1640, 140, 600, 92, { items: 'iDrive 7,iDrive 8', sel: 0, style: 'joined', size: 32 }),
        gpu('checkNow', 'vbutton', 2280, 140, 560, 92, { text: 'Check now', vicon: 'refresh', style: 'tinted', color: '#3d9bff', size: 34 },
            'event:checkNow'),
        card('wifi', X, TOP, leftW, heroH, 44),
        card('sources', X, TOP, leftW, heroH, 44),
        card('accounts', X, TOP + heroH + GAP, halfW, shortH),
        card('phone', X + halfW + GAP, TOP + heroH + GAP, halfW, shortH),
        card('network', X, TOP + heroH + shortH + 2 * GAP, leftW, body - heroH - shortH - 2 * GAP),
        card('usb', rx, TOP, rw, rowH),
        card('storage', rx, TOP + (rowH + GAP), rw, rowH),
        card('auto', rx, TOP + 2 * (rowH + GAP), rw, rowH),
        card('system', rx, TOP + 3 * (rowH + GAP), rw, rowH),
        card('logs', rx, TOP + 4 * (rowH + GAP), rw, rowH),
        gpu('restart', 'vbutton', rx, TOP + 5 * (rowH + GAP), rw, rowH, { text: 'Restart head unit', vicon: 'power', style: 'outline', size: 38 },
            'event:restart')];
    // Back (the iDrive 7 look's page; the tab has none) as other pages have it
    const backEl = by('accounts').components.find((c) => c.name === 'back');
    const src = JSON.parse(JSON.stringify({ kind: set.kind, name: 'sources', theme: set.theme, bg: set.bg, components: [nav, title, note, backEl] }));
    Object.keys(set).forEach((k) => { if (!(k in src)) src[k] = JSON.parse(JSON.stringify(set[k])); });
    src.components[0].opts.sel = 2;
    src.components[1].opts.text = 'Sources';
    src.components.push(gpu('addRepo', 'vbutton', 2280, 140, 560, 92, { text: 'Add source', vicon: 'plus', style: 'tinted', color: '#3d9bff', size: 34 },
        'event:addRepo'),
    gpu('repos', 'appList', X, TOP, R - X, body, { items: '', rowH: Math.floor(body / 4), scrollbar: true }));
    SCREENS.screens.splice(SCREENS.screens.indexOf(set) + 1, 0, src);
})();

module.exports = SCREENS;
