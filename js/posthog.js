/* ==========================================================================
   posthog.js: PostHog product analytics, loaded on EVERY page.

   PASTE YOUR PROJECT API KEY BELOW. That is the only edit needed.
   Until it is filled in, this file makes zero network requests and
   window.posthog calls are silently queued and never sent.

   POSTHOG_KEY   Project API key, starts with "phc_". It is a public key
                 (it ships in every page), so it is safe to commit.
                 Find it: posthog.com → Settings → Project → "Project API key".

   POSTHOG_HOST  "https://us.i.posthog.com" for a US cloud project,
                 "https://eu.i.posthog.com" for an EU one. The project
                 settings page shows which one yours is.

   What it records: page views, page leaves, clicks (autocapture), and,
   if session replay is switched on in the PostHog project, recordings
   with every form field masked. Our own events from irmTrack() in
   analytics.js are sent here too.

   Privacy: when a visitor's browser sends Global Privacy Control, session
   replay is turned off and nothing is linked to a person profile. Plain
   page analytics still runs, the same as GA4 in analytics.js.
   ========================================================================== */
(function () {
  'use strict';

  var POSTHOG_KEY  = '';                          // ← paste "phc_..." here
  var POSTHOG_HOST = 'https://us.i.posthog.com';  // or https://eu.i.posthog.com

  var gpc = (navigator.globalPrivacyControl === true);

  /* PostHog's standard loader snippet: defines window.posthog as a stub that
     queues calls, then loads the real library from PostHog's asset host. */
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  if (!POSTHOG_KEY) return;

  window.posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: gpc ? 'never' : 'identified_only',
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,
    disable_session_recording: gpc,
    session_recording: { maskAllInputs: true }
  });

  // Tag every event with the page's vertical (hvac, plumbing, ...) so
  // PostHog can break results down by landing page.
  var vertical = (document.body && document.body.getAttribute('data-vertical')) || 'general';
  window.posthog.register({ page_vertical: vertical });
})();
