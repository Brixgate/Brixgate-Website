/* ============================================================
   AI FOUNDATIONS — the course register

   One definition per course, read by both the card grid on
   foundations.html and the course pages themselves, so a duration
   or a title can never say two different things in two places.

   Durations here are the verified ones from the dev lead. They are
   deliberately NOT taken from the API: the cohort record on dev
   still reports "3 Weeks 4 Days" for AI Automation against a
   verified six weeks, and the page should not repeat that.

   `programme` is matched against the live /programs list to find an
   id, which is what the cohort endpoint needs. A course with no
   backend record yet still renders; it just has no cohorts.

   `ready` says whether the course page itself has been built. A course
   without one still shows as a card, but points at the waitlist and
   says so rather than linking to a URL that 404s.

   window.FND = { COURSES, api, findProgramme, fetchCohorts, fmtDate }
   ============================================================ */
(function () {
  'use strict';

  var COURSES = [
    {
      /* Not a programme. Three are — AI Frontend, AI Backend and AI
         Fullstack Development — and this entry is the page that shows
         them together, which is why match carries all three keywords
         and why the nav renders one row rather than three. */
      slug: 'software-engineering',
      page: 'foundations-software-engineering.html',
      ready: true,
      title: 'Software Engineering and AI',
      /* The full pathway. The three tracks inside it are shorter —
         Frontend 6, Backend 8 — and each states its own length on its
         own page; the card for the pathway quotes the whole thing. */
      weeks: 14,
      art: 'assets/course/pair.webp',
      accent: '#FF294E',
      accentInk: '#D6002C',
      /* The three track keywords map the API's three programmes onto
         this page. 'software engineering' is here for the entry
         itself: the nav resolves a row's page by running the row's own
         title and slug through these keys, and without it this entry
         could not find its own page — the menu showed "Page coming"
         next to a page that exists, and the link fell through to the
         tier default. Safe at this tier: fromRegister is only consulted
         for Foundations, so the INTERMEDIATE sprint cannot reach it. */
      match: ['frontend', 'front end', 'backend', 'back end', 'fullstack', 'full stack', 'software engineering', 'software-engineering'],
      tagline: 'Build software, with AI in the loop.',
      blurb: 'Three ways in \u2014 frontend, backend, or both. Start from nothing and finish having shipped something real.',
      outcome: 'You leave having built and shipped working software you can demonstrate.'
    },
    /* ---- the three tracks inside the Software Engineering pathway ----

       `track: true` keeps them out of the Foundations grid and out of
       the nav, both of which show one row for the pathway. They are
       here so each page can read its own title, length and accent from
       the same register as everything else, and so the pathway page can
       link to them without hardcoding three URLs. */
    {
      slug: 'frontend',
      page: 'foundations-frontend.html',
      ready: true, track: true, parent: 'software-engineering',
      title: 'Frontend Development + AI',
      weeks: 6,
      art: 'assets/course/pair.webp',
      accent: '#FF294E',
      accentInk: '#D6002C',
      match: ['frontend', 'front end'],
      tagline: 'Build the part people actually touch.',
      blurb: 'Six weeks from a blank file to a responsive React application, connected to a real API and deployed.',
      outcome: 'You leave with a deployed, API-connected React application you can show.'
    },
    {
      slug: 'backend',
      page: 'foundations-backend.html',
      ready: true, track: true, parent: 'software-engineering',
      title: 'Backend Development + AI',
      weeks: 8,
      art: 'assets/course/desk.webp',
      accent: '#FF5748',
      accentInk: '#CC3A1A',
      match: ['backend', 'back end'],
      tagline: 'Build the part everything else depends on.',
      blurb: 'Eight weeks to a deployed REST API with a database behind it and authentication in front of it.',
      outcome: 'You leave with a deployed, database-backed API you built and documented.'
    },
    {
      slug: 'fullstack',
      page: 'foundations-fullstack.html',
      ready: true, track: true, parent: 'software-engineering',
      title: 'Full-Stack Development + AI',
      weeks: 14,
      art: 'assets/course/present.webp',
      accent: '#C4173A',
      accentInk: '#C4173A',
      match: ['fullstack', 'full stack'],
      tagline: 'Learn. Build. Debug. Deploy. Explain.',
      blurb: 'Fourteen weeks from code fundamentals to a deployed full-stack product, frontend and backend in order.',
      outcome: 'You leave with a deployed full-stack capstone and a portfolio.'
    },
    {
      slug: 'ai-automation',
      page: 'foundations-ai-automation.html',
      ready: true,
      title: 'AI Automation',
      weeks: 6,
      art: 'assets/fnd/automations.webp',
      accent: '#FF5748',
      accentInk: '#CC3A1A',
      match: ['automation'],
      tagline: 'Make the repetitive work run itself.',
      blurb: 'Build the automations that take repetitive work off your desk, from the first trigger to something running on its own.',
      outcome: 'You leave with working automations you built, running against your own tasks.'
    },
    {
      slug: 'data-analytics',
      page: 'foundations-data-analytics.html',
      ready: true,
      title: 'Data Analytics',
      weeks: 8,
      art: 'assets/fnd/data.jpg',
      accent: '#FF294E',
      accentInk: '#D6002C',
      match: ['analytic'],
      tagline: 'Turn a spreadsheet into an answer.',
      blurb: 'Read data properly, question it, and turn it into something a room full of people will act on rather than argue with.',
      outcome: 'You leave able to take a raw dataset and defend the conclusion you draw from it.'
    },
    {
      slug: 'data-science',
      page: 'foundations-data-science.html',
      ready: true,
      title: 'Data Science',
      weeks: 16,
      art: 'assets/fnd/datascience.webp',
      accent: '#C4173A',
      accentInk: '#C4173A',
      match: ['data science', 'data-science'],
      tagline: 'The long road, walked properly.',
      blurb: 'The deepest course we run. Statistics, modelling and machine learning from the ground floor, at a pace that assumes you have never done any of it.',
      outcome: 'You leave with a trained model, the reasoning behind it, and the judgement to know what it cannot do.'
    },
    {
      slug: 'cyber-security',
      page: 'foundations-cyber-security.html',
      ready: true,
      title: 'Cyber Security',
      weeks: 16,
      art: 'assets/fnd/security.webp',
      accent: '#9A2335',
      accentInk: '#9A2335',
      match: ['cyber', 'security'],
      tagline: 'Learn to defend before you specialise.',
      blurb: 'How attacks actually work, how defences are built, and where AI helps or quietly makes things worse. No prior security background assumed.',
      outcome: 'You leave able to read an incident, reason about it, and say what you would do next.'
    },
    {
      slug: 'bapm',
      page: 'foundations-bapm.html',
      ready: true,
      /* Long name for the page, short one for chips and cards where the
         full title wraps. */
      title: 'Business Analysis & Project Management',
      short: 'BAPM',
      weeks: 12,
      art: 'assets/fnd/business.webp',
      accent: '#FF294E',
      accentInk: '#D6002C',
      match: ['bapm', 'business analysis', 'business-analysis', 'project management', 'project-management'],
      tagline: 'Find the real problem before anyone builds.',
      blurb: 'Work out what actually needs building, write it so nobody has to guess, then plan and deliver it with a record that holds up afterwards.',
      outcome: 'You leave with a full requirements pack for a real problem, written the way a delivery team can use.'
    },
    {
      slug: 'product-management',
      page: 'foundations-product-management.html',
      ready: true,
      title: 'Product Management',
      weeks: 12,
      art: 'assets/fnd/business.webp',
      accent: '#FF5748',
      accentInk: '#CC3A1A',
      match: ['product management', 'product-management'],
      tagline: 'Ship things on time, with the receipts.',
      blurb: 'Decide what is worth building and find out whether it worked. Talk to users, read the evidence, and choose what not to build.',
      outcome: 'You leave having planned and run a project end to end, with the artefacts to show for it.'
    }
  ];

  var api = (location.hostname === 'brixgate.com' || location.hostname === 'www.brixgate.com')
    ? 'https://api.brixgate.com'
    : 'https://dev.api.brixgate.com';

  var programmesPromise = null;
  function programmes() {
    if (!programmesPromise) {
      programmesPromise = fetch(api + '/api/v1/programs?level=BEGINNER&size=100')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return (j && j.data && j.data.programs) || []; })
        .catch(function () { return []; });
    }
    return programmesPromise;
  }

  /* Title first, slug only as a fallback.
 
     The comment here used to say "name match, not slug" while the code
     searched title and slug in one string, so a wrong slug could still
     decide which programme a page applied to. It did: programme 29 is
     titled "Data Analytics" but carries the slug "data-science", and 26
     is "Data Science" carrying "data-analytics". The Data Science page
     looked for "data science", hit 29's slug first because 29 comes
     earlier in the API's list, and sent every applicant for the
     sixteen-week Data Science course into the eight-week Data Analytics
     one. Both Foundations pages resolved to the same programme id.
 
     A title is what an admin typed and can see. A slug is derived, is
     rarely looked at, and has been wrong in production. Reading the
     title across the whole list before touching a slug means one bad
     slug can no longer misroute an application. */
  function findProgramme(course, list) {
    var keys = course.match.map(function (m) { return m.replace(/-/g, ' '); });
    var fields = ['title', 'slug'];
    for (var pass = 0; pass < fields.length; pass++) {
      for (var i = 0; i < list.length; i++) {
        var hay = String(list[i][fields[pass]] || '').toLowerCase().replace(/[-_]+/g, ' ');
        for (var j = 0; j < keys.length; j++) {
          if (hay.indexOf(keys[j]) !== -1) return list[i];
        }
      }
    }
    return null;
  }

  /* Cohorts hang off the programme id, so this is a two step lookup:
     name to id, then id to cohorts. Resolves to [] rather than
     rejecting, because an empty cohort list is a normal state here. */
  /* The duration a cohort actually runs for, as the admin set it.
     Some cohorts ship without a duration string, so it falls back to
     the dates they always carry. Returns '' when neither is usable,
     and the caller keeps whatever it was showing. */
  function durationOf(cohort) {
    if (!cohort) return '';
    if (cohort.duration) return String(cohort.duration);
    var a = new Date(cohort.start_date), b = new Date(cohort.end_date);
    if (isNaN(a) || isNaN(b)) return '';
    var days = Math.round((b - a) / 86400000);
    if (days <= 0) return '';
    var w = Math.floor(days / 7), d = days % 7;
    return [
      w ? w + ' Week' + (w > 1 ? 's' : '') : '',
      d ? d + ' Day'  + (d > 1 ? 's' : '') : ''
    ].filter(Boolean).join(' ');
  }

  function fetchCohorts(course) {
    return programmes().then(function (list) {
      var p = findProgramme(course, list);
      if (!p) return { programme: null, cohorts: [] };
      return fetch(api + '/api/v1/programs/' + p.id + '/cohorts')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          return { programme: p, cohorts: (j && j.data && j.data.cohorts) || [] };
        })
        .catch(function () { return { programme: p, cohorts: [] }; });
    });
  }

  function fmtDate(iso) {
    if (!iso) return null;
    var d = new Date(iso);
    if (isNaN(d)) return null;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  window.FND = {
    COURSES: COURSES,
    api: api,
    programmes: programmes,
    findProgramme: findProgramme,
    fetchCohorts: fetchCohorts,
    fmtDate: fmtDate,
    durationOf: durationOf
  };
})();
