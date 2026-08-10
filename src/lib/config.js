// Shared app configuration. Kept in one place so the Google Apps Script
// endpoint and storage key aren't duplicated across components.

// Google Apps Script Web App endpoint (GET = cashier names, POST = submissions).
export const WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbwhCE27R4leXTAM238pXBuLxr8OF5rR1ZOfledqm9Ih3KlXKv_Ju_gYbgSDIyIeVy8e/exec'

// localStorage key for unsynced submissions.
export const STORAGE_KEY = 'cashForm_submissions'
