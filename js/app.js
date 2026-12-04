/**
 * RIVOSHIELD front-end entry point.
 * Architecture (MVC):
 *   js/models       state + business rules (garage, setup, user, catalogue)
 *   js/views        templates (pure HTML strings, shared with the build) + DOM views
 *   js/controllers  wire views to models for each page
 *   js/data, js/i18n  catalogue and translations
 */
import { AppController } from './controllers/AppController.js';

const start = () => { window.rivoshield = new AppController(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
