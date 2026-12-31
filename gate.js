'use strict';
/* Each time Apollo is opened on its own site, the sign-in page comes first. Without a client ID in config.js, inside another page, or without internet, Apollo opens directly. */
{
  const G = (window.APOLLO_CONFIG || { google: {} }).google; let seen = true; try { seen = !!sessionStorage.getItem('apolo-in'); } catch { /* storage is off, so a sign-in could not be remembered */ }
  window.APOLLO_LOGIN = !!G.clientId && top === self && !window.claude;
  if (APOLLO_LOGIN && !seen && navigator.onLine) location.replace('login.html');
}
