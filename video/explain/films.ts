import type {Film} from './spec.ts';
export const fourQuestions: Film = {
  project: 'website', shop: {name: 'Rangoli Boutique', kind: 'Tailoring'},
  parts: [{title: 'What you do', ask: 'What do\nyou do?', icon: 'bag'}, {title: 'Trust', ask: 'Can I\ntrust you?', icon: 'camera'}, {title: 'Timings', ask: 'Are you open?\nWhere?', icon: 'pin'}, {title: 'Reach you', ask: 'How do I\nreach you?', icon: 'call'}],
  beats: [
    {say: 'Every new customer asks four questions before they call you.', keys: ['four questions']},
    {say: 'A good website answers all four, even when your hands are full.', keys: ['website', 'all four']},
    {say: 'Without one, they look you up, find nothing to open, and try the next shop.', keys: ['nothing to open', 'next shop']},
    {say: 'Question one. What do you do? Your website shows your work and your services on one clean page.', keys: ['What do you do', 'services']},
    {say: 'Two. Can I trust you? They see real photos of your work, and the person behind the shop.', keys: ['Can I trust you', 'real photos']},
    {say: 'Three. Are you open, and where are you? Your timings and your map are right there.', keys: ['open', 'where', 'timings', 'map']},
    {say: 'Four. How do I reach you? One tap, and your phone is ringing.', keys: ['reach you', 'One tap']},
    {say: 'That is what we do at Infinity Web and Apps. We build websites for small businesses in Bengaluru, for ₹10,000.', keys: ['build websites', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us what your business does.', keys: ['WEBSITE']},
  ],
};
export const frontDesk: Film = {
  project: 'orbit', shop: {name: 'Glow Salon', kind: 'Salon'},
  parts: [{title: 'Replies', ask: 'Replies', icon: 'chat'}, {title: 'Bookings', ask: 'Bookings', icon: 'calendar'}, {title: 'Reminders', ask: 'Reminders', icon: 'bell'}, {title: 'Your books', ask: 'Your books', icon: 'book'}],
  beats: [
    {say: 'What if your shop had a front desk that never goes home?', keys: ['front desk', 'never goes home']},
    {say: 'That is Orbit. An AI team for small businesses, and it is coming soon.', keys: ['Orbit', 'coming soon']},
    {say: 'Because right now, the front desk is you. You reply, you write down bookings, you remind people, and you do the bills at night.', keys: ['you']},
    {say: 'First, replies. A customer asks on your website, are you free at six? Aria, your AI receptionist, answers right away.', keys: ['replies', 'answers right away']},
    {say: 'Second, bookings. She finds the free slot, books it, and never gives it to two people.', keys: ['bookings', 'books it']},
    {say: "Third, reminders. Your customer gets one before the visit, so you don't have to chase.", keys: ['reminders', 'before the visit']},
    {say: 'Fourth, your books. Scan a bill and it is noted. At night, you get one summary of the day.', keys: ['your books', 'one summary']},
    {say: 'And when a chat needs you, you simply take over.', keys: ['take over']},
    {say: 'Orbit. The AI front desk for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
};
