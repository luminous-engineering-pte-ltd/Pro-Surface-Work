export const reviewPlatforms = [
  { id: 'google', name: 'Google', description: 'Star ratings and written reviews from customers.', href: 'https://maps.app.goo.gl/uhdDV3wg1tBqHB6R8', label: 'Read on Google' },
  { id: 'facebook', name: 'Facebook', description: 'Customer recommendations on our Facebook page.', href: 'https://www.facebook.com/prosurfaceworks/reviews', label: 'Read on Facebook' },
  { id: 'trustpilot', name: 'Trustpilot', description: 'Our newest review profile. Reviews here are just starting.', href: 'https://www.trustpilot.com/review/prosurfaceworks.com', label: 'Read on Trustpilot' },
  { id: 'carousell', name: 'Carousell', description: 'Ratings left by customers who booked through Carousell.', href: 'https://carousell.app.link/wKVq9usqu8b', label: 'Read on Carousell' }
];

// Public source checked against the original Trustpilot review. No customer name is reproduced.
export const trustpilotExcerpt = {
  text: 'Bryan and the team at Pro Surface Works were great to work with from start to finish.',
  href: 'https://www.trustpilot.com/reviews/6af207db3d5d2958a115a072',
  published: '2026-11-09',
  publishedLabel: '9 November 2026'
};

// Add only platform-issued embed codes; profile URLs alone are not review widgets.
export const reviewFaqs = [
  { question: 'Are these reviews from real customers?', answer: 'The profiles linked on this page contain reviews posted by people describing their experience with Pro Surface Works on Google, Facebook, Trustpilot, or Carousell. Follow the original links to check the reviewer, date, and full feedback for yourself.' },
  { question: 'Why do you have fewer reviews on Trustpilot than on Google?', answer: 'Our Trustpilot profile was set up recently. Most customers in Singapore leave reviews on Google, so that is where the bulk of our feedback sits for now.' },
  { question: 'What should I do if I am not happy with the work?', answer: 'Contact us first on WhatsApp at +65 8597 9456 or by email at support@prosurfaceworks.com. Workmanship issues are covered under our warranty of 6 to 12 months, depending on the job. You are still free to leave an honest review at any time.' },
  { question: 'Do you reply to negative reviews?', answer: 'Yes. We reply to critical reviews to explain what happened and what we did about it. We do not ask customers to remove reviews.' },
  { question: "Can I trust reviews shown on a company's own website?", answer: 'Treat any company website with some caution, ours included. That is why we link directly to the platforms where reviews were posted. The full, unfiltered picture is always on Google, Facebook, and Trustpilot.' }
];
