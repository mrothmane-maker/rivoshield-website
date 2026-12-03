// 1. Interactive Render Gallery
const mainImage = document.getElementById('current-render');
const captionText = document.getElementById('render-caption');
const thumbnails = document.querySelectorAll('.thumb');

thumbnails.forEach((thumb) => {
  thumb.addEventListener('click', () => {
    // Swap the large main image and caption to match the clicked thumbnail
    mainImage.src = thumb.src;
    captionText.textContent = thumb.dataset.caption;

    // Move the red active highlight border to the clicked thumbnail
    thumbnails.forEach((t) => t.classList.remove('active'));
    thumb.classList.add('active');
  });
});

// 2. Quote Form Handling -> Direct to WhatsApp
const quoteForm = document.getElementById('quote-form');
const feedback = document.getElementById('form-feedback');

// REPLACE THIS with your real business WhatsApp number (e.g., 212612345678)
const RIVOSHIELD_WHATSAPP = "212625028762";

quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = document.getElementById('client-name').value.trim();
  const phone = document.getElementById('client-phone').value.trim();
  const vehicle = document.getElementById('vehicle-model').value;
  const product = document.getElementById('product-select').value;
  const notes = document.getElementById('notes').value.trim();

  // Format a clean, structured message
  const message =
    `*RIVOSHIELD — New Quote Inquiry*\n` +
    `• *Client:* ${name}\n` +
    `• *Contact:* ${phone}\n` +
    `• *Vehicle:* ${vehicle}\n` +
    `• *Product:* ${product}\n` +
    (notes ? `• *Specs/Notes:* ${notes}` : ``);

  // Encode text so spaces and line breaks work safely in a URL
  const whatsappURL = `https://wa.me/${RIVOSHIELD_WHATSAPP}?text=${encodeURIComponent(message)}`;

  feedback.innerHTML = `
    <div style="padding: 1rem; border-left: 3px solid var(--accent); background: var(--bg-dark);">
      <strong>Opening WhatsApp...</strong><br>
      <span style="color: var(--text-muted); font-size: 0.85rem;">
        If WhatsApp didn't launch automatically, <a href="${whatsappURL}" target="_blank" style="color: var(--accent);">click here to send your quote</a>.
      </span>
    </div>
  `;

  window.open(whatsappURL, '_blank');
  quoteForm.reset();
});