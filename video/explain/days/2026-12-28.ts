/** 28 December 2026. Two reels ask the viewer to choose, one more is in Kannada. Short and long slots are swapped again. The reasons are in config/plans/2026-12-28.md. */
import type {Film, Story} from '../spec.ts';
const AUTO = {card: 'AI automations\nfor businesses', badge: 'AI\nautomations', icon: 'bolt', on: 'AI automations', word: 'AUTOMATION'}, APP = {card: 'Mobile apps\nfor businesses', badge: 'Mobile\napps', icon: 'phone', on: 'mobile apps', word: 'APP'};
const ORBIT: Story['promise'] = {k: 'orbit', name: 'Orbit', team: 'AI team', soon: 'coming soon'}, WE = 'We are Infinity Web and Apps.';

export const priceOrAsk: Film = {
  project: 'website', shop: {name: 'Example bakery', kind: 'Bakery'}, parts: [],
  beats: [
    {say: 'One bakery shows the price. One says, ask us. Which one would you pick?', keys: ['shows the price', 'Which one']},
    {say: 'Late at night, nobody answers. So put the price on your website.', keys: ['nobody answers', 'the price', 'your website']},
    {say: `${WE} We build websites for small businesses in Bengaluru, for ₹10,000.`, keys: ['Infinity Web and Apps', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us which one you picked.', keys: ['WEBSITE']},
  ],
  story: {turn: 2, reply: 'I picked the price.', parts: [], hook: {k: 'draw', art: 'pick', on: 'Which one'},
    promise: {k: 'one', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'big', icon: 'cake', text: 'Ask us for the price', look: 'bad', then: 'the price', to: {icon: 'cake', text: 'Birthday cake: ₹650', look: 'good'}}, {k: 'row', icon: 'moon', a: '11 PM: no reply', look: 'bad', on: 'nobody answers', then: 'the price', to: {a: '11 PM: price is there', look: 'good', icon: 'tick'}}, {k: 'button', icon: 'bag', text: 'Order this cake', on: 'your website'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'globe', text: 'Websites', look: 'tint'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}, {k: 'row', icon: 'rupee', a: '₹10,000', look: 'good', on: '₹10,000'}]}}},
};
export const notTonight: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'},
  parts: [{title: 'The order', ask: 'New order,\ninto the list', icon: 'list'}, {title: 'The customer', ask: 'New customer,\nsaved', icon: 'person'}, {title: 'The date', ask: 'The date, in\nyour calendar', icon: 'calendar'}, {title: 'The file', ask: 'The file, in\nits folder', icon: 'note'}],
  beats: [
    {say: 'Do not spend tonight on copy and paste.', keys: ['Do not', 'copy and paste']},
    {say: 'Here are four small jobs an AI automation could do for you.', keys: ['four small jobs', 'AI automation']},
    {say: 'Because each one takes only a minute. And you do them all day.', keys: ['only a minute', 'all day']},
    {say: 'One. A new order comes in. It goes into your list, by itself.', keys: ['new order', 'by itself']},
    {say: 'Two. A new customer writes. The name and the number are saved.', keys: ['new customer', 'are saved']},
    {say: 'Three. Someone picks a date. It goes into your calendar.', keys: ['a date', 'your calendar']},
    {say: 'Four. A file arrives. It goes into the right folder, with the right name.', keys: ['A file', 'the right folder']},
    {say: 'You check it. You do not type it. At Infinity Web and Apps, we build AI automations for businesses in Bengaluru.', keys: ['You check it', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what you copy every day.', keys: ['AUTOMATION']},
  ],
  story: {turn: 3, reply: 'Orders, into a sheet.', service: AUTO, aside: {icon: 'tick', text: 'You check.\nYou do not type.'}, last: {skin: 'note', title: 'Tonight (example)', blocks: [{k: 'row', icon: 'tick', a: 'Order in the list', look: 'good'}, {k: 'row', icon: 'tick', a: 'Customer saved', look: 'good'}, {k: 'row', icon: 'tick', a: 'Date in the calendar', look: 'good'}, {k: 'row', icon: 'tick', a: 'File in its folder', look: 'good'}]},
    hook: {k: 'draw', art: 'copy', on: 'copy and'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'note', title: 'By hand (example)', blocks: [{k: 'row', icon: 'pen', a: 'Copy the name', b: '1 minute', look: 'plain', on: 'each one'}, {k: 'row', icon: 'pen', a: 'Copy the number', b: '1 minute', look: 'plain', on: 'takes only'}, {k: 'big', icon: 'repeat', text: 'Again and again', look: 'bad', on: 'all day'}]}},
    parts: [
      {dock: 'It goes', p: {skin: 'note', title: 'Your order list', blocks: [{k: 'say', who: 'Asha', text: '2 boxes of laddu, please'}, {k: 'row', icon: 'list', a: 'Asha: 2 boxes', b: 'Added', look: 'good', on: 'your list'}]}},
      {dock: 'The name', p: {skin: 'note', title: 'Your customers', blocks: [{k: 'say', who: 'New customer', text: 'Hi, this is Rohan'}, {k: 'row', icon: 'person', a: 'Rohan', b: 'Name saved', look: 'good', on: 'The name'}, {k: 'row', icon: 'phone', a: 'His number', b: 'Saved', look: 'good', on: 'the number'}]}},
      {dock: 'It goes', p: {skin: 'note', title: 'Your calendar', blocks: [{k: 'say', who: 'Rohan', text: 'Saturday at 5 works'}, {k: 'row', icon: 'calendar', a: 'Saturday, 5 PM', b: 'Rohan', look: 'good', on: 'your calendar'}]}},
      {dock: 'It goes', p: {skin: 'note', title: 'Your files', blocks: [{k: 'row', icon: 'note', a: 'IMG_4471', look: 'bad', on: 'It goes', then: 'the right name', to: {a: 'Rohan, order form', look: 'good', icon: 'tick'}}, {k: 'row', icon: 'book', a: 'Folder: December orders', look: 'tint', on: 'right folder'}]}},
    ]},
};
export const eggless: Film = {
  project: 'website', shop: {name: 'Example bakery', kind: 'Bakery'}, parts: [],
  beats: [
    {say: 'She said eggless. You baked it with egg. Now what?', keys: ['eggless', 'with egg']},
    {say: 'What if every order was read back first? Eggless, one kilo, Saturday. And she says yes before you bake.', keys: ['read back first', 'she says yes']},
    {say: `${WE} We build AI automations for businesses in Bengaluru.`, keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what goes wrong with your orders.', keys: ['AUTOMATION']},
  ],
  story: {turn: 1, reply: 'The flavour, last week.', service: AUTO, parts: [], hook: {k: 'draw', art: 'egg', on: 'with egg'},
    promise: {k: 'one', p: {skin: 'phone', title: 'Example bakery', blocks: [{k: 'say', who: 'Sent automatically', mine: true, text: 'Is this right?', on: 'every order'}, {k: 'sum', title: 'Your cake', rows: [['Type', 'Eggless'], ['Size', '1 kg'], ['Day', 'Saturday']], on: 'Eggless'}, {k: 'say', who: 'Customer', text: 'Yes, all correct!', on: 'she says'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'tick', a: 'Every order read back', look: 'good', on: 'We build'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}]}}},
};
export const oneLink: Film = {
  project: 'website', shop: {name: 'Example studio', kind: 'Studio'},
  parts: [{title: 'Your best six', ask: 'Only your\nbest six', icon: 'star'}, {title: 'What it costs', ask: 'What it is,\nand the price', icon: 'rupee'}, {title: 'In groups', ask: 'Put them\nin groups', icon: 'gift'}, {title: 'One button', ask: 'One button\nto ask', icon: 'chat'}],
  beats: [
    {say: 'Can you send some photos? So you scroll. And scroll. And scroll.', keys: ['some photos', 'And scroll']},
    {say: 'Send one link instead. Put four things on that page.', keys: ['one link', 'four things']},
    {say: 'Because your best work is lost between lunch photos and screenshots.', keys: ['your best work', 'lunch photos']},
    {say: 'One. Your best six. Not all sixty.', keys: ['best six', 'Not all sixty']},
    {say: 'Two. Under each photo, say what it is, and what it costs.', keys: ['what it is', 'what it costs']},
    {say: 'Three. Put them in groups. Birthdays here, and weddings there.', keys: ['in groups', 'Birthdays', 'weddings']},
    {say: 'Four. One button, right under the photos. Ask about this one.', keys: ['One button', 'Ask about']},
    {say: 'Now you send one link, and you are done. At Infinity Web and Apps, we build websites for small businesses in Bengaluru, for ₹10,000.', keys: ['one link', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us what photos people ask you for.', keys: ['WEBSITE']},
  ],
  story: {turn: 0, reply: 'Birthday decorations!', aside: {icon: 'link', text: 'One link,\nyour best six'}, last: {skin: 'site', title: 'Party Studio', blocks: [{k: 'row', icon: 'cake', a: 'Birthdays', b: 'From ₹3,500', look: 'tint'}, {k: 'photos', icons: ['gift', 'cake', 'star']}, {k: 'button', icon: 'chat', text: 'Ask about this one'}, {k: 'row', icon: 'heart', a: 'Weddings', b: 'From ₹9,000', look: 'tint'}]},
    hook: {k: 'draw', art: 'scroll', on: 'And scroll'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'phone', title: 'Your photos (example)', blocks: [{k: 'row', icon: 'search', a: 'Your best work?', look: 'plain', on: 'your best'}, {k: 'photos', icons: ['cup', 'cookie', 'cup'], on: 'lunch photos'}, {k: 'row', icon: 'phone', a: '300 screenshots', look: 'bad', on: 'screenshots'}]}},
    parts: [
      {dock: 'Not all', p: {skin: 'site', title: 'Party Studio', blocks: [{k: 'photos', icons: ['gift', 'cake', 'heart']}, {k: 'photos', icons: ['star', 'gift', 'cake']}, {k: 'row', icon: 'tick', a: 'Six photos, no more', look: 'good', on: 'Not all'}]}},
      {dock: 'say what', p: {skin: 'site', title: 'Party Studio', blocks: [{k: 'big', icon: 'cake', text: 'Cake table', look: 'tint', on: 'what it is'}, {k: 'row', icon: 'rupee', a: 'From ₹3,500', b: 'Example price', look: 'good', on: 'what it costs'}]}},
      {dock: 'Birthdays here', p: {skin: 'site', title: 'Party Studio', blocks: [{k: 'row', icon: 'cake', a: 'Birthdays', b: '3 photos', look: 'tint', on: 'Birthdays'}, {k: 'row', icon: 'heart', a: 'Weddings', b: '3 photos', look: 'tint', on: 'weddings'}]}},
      {dock: 'right under', p: {skin: 'site', title: 'Party Studio', blocks: [{k: 'big', icon: 'cake', text: 'From ₹3,500', look: 'tint'}, {k: 'button', icon: 'chat', text: 'Ask about this one', on: 'right under', tap: 'about this', done: 'Message opened'}]}},
    ]},
};
export const orderReady: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'Is my order ready? That is the tenth call today.', keys: ['order ready', 'tenth call']},
    {say: 'What if they could just look, in your own app? Order taken. Being made. Ready to collect.', keys: ['just look', 'your own app', 'Ready to collect']},
    {say: `${WE} We build mobile apps for businesses in Bengaluru.`, keys: ['Infinity Web and Apps', 'mobile apps']},
    {say: 'Send us a message that says APP, and tell us what people call you about.', keys: ['APP']},
  ],
  story: {turn: 3, reply: 'They ask if it is ready.', service: APP, parts: [], hook: {k: 'draw', art: 'ready', on: 'the tenth'},
    promise: {k: 'one', p: {skin: 'phone', title: 'Your shop app', blocks: [{k: 'row', icon: 'bag', a: "Kavya's order", look: 'plain'}, {k: 'row', icon: 'tick', a: 'Order taken', look: 'good', on: 'Order taken'}, {k: 'row', icon: 'clock', a: 'Being made', look: 'tint', on: 'Being made', then: 'Ready to', to: {a: 'Being made', look: 'good', icon: 'tick'}}, {k: 'toast', icon: 'bell', title: 'Ready to collect', text: 'See you at the shop', on: 'Ready to'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'phone', text: 'Mobile apps', look: 'tint'}, {k: 'row', icon: 'search', a: 'They look, not call', look: 'good', on: 'We build'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}]}}},
};

export const whichMessage: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'Two reminders for the same visit. Which one would you answer?', keys: ['Two reminders', 'Which one']},
    {say: 'Nudge writes like B. Her name, her time, and an easy way to say yes, or to move it.', keys: ['Nudge', 'like B', 'say yes', 'move it']},
    {say: 'Nudge sends the reminders in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'Did you pick A or B? Tell us in the comments, and follow us.', keys: ['A or B', 'follow us']},
  ],
  story: {turn: 3, icons: ['bell', 'person', 'clock', 'tick'], parts: [], hook: {k: 'draw', art: 'two', on: 'Which one'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Nudge, by Orbit', blocks: [{k: 'say', who: 'Reminder B', mine: true, text: 'Hi Riya, your haircut is tomorrow at 4 PM.', on: 'Her name'}, {k: 'row', icon: 'tick', a: '1: Yes, I am coming', look: 'good', on: 'say yes'}, {k: 'row', icon: 'calendar', a: '2: Move my visit', look: 'tint', on: 'move it'}]}},
    problem: ORBIT},
};
export const gstBill: Film = {
  project: 'orbit', shop: {name: 'Example studio', kind: 'Studio'},
  parts: [{title: 'Her details', ask: 'Her company\nand GST no.', icon: 'person'}, {title: 'The tax', ask: 'The tax,\nworked out', icon: 'rupee'}, {title: 'The number', ask: 'The next\nbill number', icon: 'list'}, {title: 'Your check', ask: 'You check,\nthen send', icon: 'tick'}],
  beats: [
    {say: 'She wants a GST bill. You are looking for a calculator.', keys: ['GST bill', 'a calculator']},
    {say: 'Ledger can make it. Ledger does the invoices in Orbit, an AI team for small businesses, coming soon.', keys: ['Ledger', 'Orbit', 'AI team', 'coming soon']},
    {say: 'Because by hand, you hunt for the last bill number, then work out the tax, and hope.', keys: ['last bill number', 'the tax']},
    {say: 'First, the details. Her company name and her GST number go on the invoice.', keys: ['the details', 'GST number']},
    {say: 'Next, the tax. If your shop is registered, Ledger works out the GST from the rate you set.', keys: ['the tax', 'the rate you set']},
    {say: 'Then, the number. Each invoice gets the next one, so none is repeated.', keys: ['the number', 'the next one']},
    {say: 'Last, your check. It starts as a draft. You look, and then you send it.', keys: ['your check', 'you send it']},
    {say: 'After that, you see which bills are paid, and which are waiting.', keys: ['are paid', 'are waiting']},
    {say: 'Ledger, by Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 0, hook: {k: 'draw', art: 'gst', on: 'You are'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'note', title: 'By hand (example)', blocks: [{k: 'row', icon: 'search', a: 'Last bill: 41? 42?', look: 'bad', on: 'the last'}, {k: 'row', icon: 'rupee', a: 'Tax: ?', look: 'bad', on: 'the tax'}, {k: 'row', icon: 'heart', a: 'Hope it is right', look: 'plain', on: 'and hope'}]}},
    parts: [
      {dock: 'Her company', p: {skin: 'orbit', title: 'Invoice (example)', blocks: [{k: 'row', icon: 'person', a: 'Asha Designs', b: 'Company name', look: 'tint', on: 'Her company'}, {k: 'row', icon: 'note', a: '29ABCDE1234F1Z5', b: 'GST number', look: 'tint', on: 'her GST'}]}},
      {dock: 'If your', p: {skin: 'orbit', title: 'Invoice (example)', blocks: [{k: 'sum', title: 'Photo shoot: ₹2,000', rows: [['CGST 9%', '₹180'], ['SGST 9%', '₹180'], ['Total', '₹2,360']], on: 'works out'}, {k: 'row', icon: 'pen', a: 'Rate: 18%', b: 'You set it', look: 'good', on: 'the rate'}]}},
      {dock: 'Each invoice', p: {skin: 'orbit', title: 'Your invoices', blocks: [{k: 'row', icon: 'tick', a: 'Bill 41', look: 'plain'}, {k: 'row', icon: 'tick', a: 'Bill 42', look: 'plain', on: 'Each invoice'}, {k: 'row', icon: 'list', a: 'Bill 43: Asha Designs', look: 'good', on: 'the next'}]}},
      {dock: 'It starts', p: {skin: 'orbit', title: 'Bill 43 (example)', blocks: [{k: 'sum', title: 'Asha Designs', rows: [['GST no.', '29ABCDE1234F1Z5'], ['Photo shoot', '₹2,000'], ['Total with GST', '₹2,360']], on: 'It starts'}, {k: 'row', icon: 'pen', a: 'Draft', b: 'Not sent yet', look: 'plain', on: 'a draft', then: 'you send', to: {a: 'Sent', b: 'You sent it', look: 'good', icon: 'tick'}}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Your invoices', blocks: [{k: 'row', icon: 'tick', a: 'Bill 42: ₹1,500', b: 'Paid', look: 'good', on: 'are paid'}, {k: 'row', icon: 'clock', a: 'Bill 43: ₹2,360', b: 'Waiting', look: 'tint', on: 'are waiting'}]}}},
};
export const cashToday: Film = {
  project: 'orbit', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'How much cash came in today? You are guessing again.', keys: ['How much cash', 'guessing again']},
    {say: 'Khata asks you every evening. You type one number, and it goes into your books.', keys: ['Khata', 'every evening', 'one number', 'your books']},
    {say: 'Khata keeps the books in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'One number a night. No guessing at month end. Follow us, and see it first.', keys: ['One number', 'Follow us']},
  ],
  story: {turn: 2, icons: ['moon', 'rupee', 'book', 'tick'], parts: [], hook: {k: 'draw', art: 'cash', on: 'You are'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'say', who: 'Khata, 9 PM', text: 'How much did you take in cash today?', on: 'every evening'}, {k: 'say', who: 'You', mine: true, text: '8,500', on: 'one number'}, {k: 'sum', title: 'Your books (example)', rows: [['27 December, cash', '₹7,200'], ['28 December, cash', '₹8,500']], on: 'goes into'}]}},
    problem: ORBIT},
};
export const inKannada: Film = {
  project: 'orbit', shop: {name: 'Example clinic', kind: 'Clinic'},
  parts: [{title: 'The hello', ask: 'Hello,\nin Kannada', icon: 'chat'}, {title: 'The price', ask: 'She asks\nthe price', icon: 'rupee'}, {title: 'The visit', ask: 'It books\nher visit', icon: 'calendar'}, {title: 'The language', ask: 'Hindi?\nEnglish?', icon: 'call'}],
  beats: [
    {say: 'The phone rings. She speaks Kannada. Your helper does not.', keys: ['speaks Kannada', 'does not']},
    {say: 'Vox will answer her. It is the voice agent in Orbit, our AI team for small businesses. Coming by the end of January.', keys: ['Vox', 'Orbit', 'end of January']},
    {say: 'Because on a phone call, nobody can stop and look up a word.', keys: ['a phone call', 'look up a word']},
    {say: 'First, the hello. Vox will greet her in Kannada, in your shop name.', keys: ['the hello', 'in Kannada']},
    {say: 'Then she asks the price. Vox will tell her, from your own list.', keys: ['the price', 'your own list']},
    {say: 'Next, the visit. It will check your free times, and book her in.', keys: ['the visit', 'book her in']},
    {say: 'The next caller speaks Hindi? Or English? Vox will answer in those too.', keys: ['Hindi', 'English']},
    {say: 'And when a caller asks for a person, it will connect the call to your team.', keys: ['a person', 'your team']},
    {say: 'Vox, by Orbit. Coming by the end of January. Follow us, and see it first.', keys: ['end of January', 'Follow us']},
  ],
  story: {turn: 1, soon: 'Coming by the end of January', hook: {k: 'draw', art: 'rings', on: 'Your helper'}, promise: {k: 'orbit', name: 'Orbit', team: 'AI team', soon: 'Coming by'},
    problem: {k: 'one', p: {skin: 'note', title: 'On the call (example)', blocks: [{k: 'say', who: 'Caller', text: 'ಇವತ್ತು ಸಮಯ ಇದೆಯಾ?', on: 'nobody can'}, {k: 'say', who: 'Your helper', mine: true, text: 'Sorry? One minute…', on: 'look up'}]}},
    parts: [
      {dock: 'Vox will', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'row', icon: 'call', a: 'Call from Lakshmi', look: 'tint', on: 'Vox will'}, {k: 'say', who: 'Vox', mine: true, text: 'ನಮಸ್ಕಾರ, ಕೇರ್ ಕ್ಲಿನಿಕ್.', on: 'in Kannada'}, {k: 'row', icon: 'chat', a: 'Hello, Care Clinic', b: 'In Kannada', look: 'good', on: 'your shop'}]}},
      {dock: 'Vox will', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Lakshmi', text: 'ಚೆಕಪ್ ಎಷ್ಟು?', on: 'Vox will'}, {k: 'say', who: 'Vox', mine: true, text: 'ಚೆಕಪ್ ₹500.', on: 'tell her'}, {k: 'row', icon: 'list', a: 'Check-up: ₹500', b: 'From your list', look: 'good', on: 'your own'}]}},
      {dock: 'It will', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Vox: 5 PM is free', mine: true, text: '5 ಗಂಟೆಗೆ ಸಮಯ ಇದೆ.', on: 'It will'}, {k: 'say', who: 'Lakshmi: yes, 5 PM', text: 'ಸರಿ, 5 ಗಂಟೆಗೆ ಬರ್ತೀನಿ.', on: 'free times'}, {k: 'row', icon: 'tick', a: 'Today, 5 PM', b: 'Lakshmi, booked', look: 'good', on: 'book her'}]}},
      {dock: 'Or English', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Caller: open today?', text: 'आज खुला है?', on: 'Or English'}, {k: 'say', who: 'Vox: yes, until 7', mine: true, text: 'हाँ, 7 बजे तक।', on: 'Vox will'}, {k: 'row', icon: 'chat', a: 'English too', look: 'good', on: 'those too'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Caller', text: 'Can I speak to someone?', on: 'asks for'}, {k: 'row', icon: 'call', a: 'Connecting to your team', look: 'good', on: 'connect the'}]}}},
};
export const priceBoard: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'The photo', ask: 'It reads\nthe photo', icon: 'camera'}, {title: 'Not sure?', ask: 'Not sure?\nIt says so', icon: 'search'}, {title: 'Your yes', ask: 'You check,\nthen add', icon: 'tick'}, {title: 'A new price', ask: 'New price?\nJust say it', icon: 'pen'}],
  beats: [
    {say: 'Your prices are on the wall. Take one photo of them.', keys: ['on the wall', 'one photo']},
    {say: 'Orbit can read it for you. Orbit is an AI team for small businesses, coming soon.', keys: ['Orbit', 'read it', 'AI team', 'coming soon']},
    {say: 'Because nobody wants to type forty services, one by one.', keys: ['forty services', 'one by one']},
    {say: 'First, the photo. Orbit lists each service, with its price.', keys: ['the photo', 'its price']},
    {say: 'Not sure about one? It marks it, please check.', keys: ['Not sure', 'please check']},
    {say: 'Then, your yes. Nothing is added until you tap Add.', keys: ['your yes', 'tap Add']},
    {say: 'A new price later? Just tell Orbit. Haircut is now four hundred and fifty.', keys: ['new price', 'Just tell Orbit']},
    {say: 'It shows you the change first. You say yes, and it is done.', keys: ['the change first', 'You say yes']},
    {say: 'Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 3, hook: {k: 'draw', art: 'board', on: 'one photo'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'note', title: 'By hand (example)', blocks: [{k: 'row', icon: 'pen', a: 'Haircut', b: 'Typed', look: 'plain', on: 'nobody wants'}, {k: 'row', icon: 'pen', a: 'Beard trim', b: 'Typed', look: 'plain', on: 'to type'}, {k: 'big', icon: 'repeat', text: '38 more to go', look: 'bad', on: 'one by'}]}},
    parts: [
      {dock: 'Orbit lists', p: {skin: 'orbit', title: 'From your photo', blocks: [{k: 'row', icon: 'scissors', a: 'Haircut', b: '₹400', look: 'tint', on: 'Orbit lists'}, {k: 'row', icon: 'scissors', a: 'Beard trim', b: '₹150', look: 'tint', on: 'each service'}, {k: 'row', icon: 'star', a: 'Hair spa', b: '₹900', look: 'tint', on: 'its price'}]}},
      {dock: 'It marks', p: {skin: 'orbit', title: 'From your photo', blocks: [{k: 'row', icon: 'tick', a: 'Hair spa', b: '₹900', look: 'good'}, {k: 'row', icon: 'search', a: 'Massage: ₹300?', b: 'Please check', look: 'bad', on: 'please check'}]}},
      {dock: 'Nothing is', p: {skin: 'orbit', title: 'From your photo', blocks: [{k: 'row', icon: 'pen', a: 'Massage: ₹300', b: 'You checked it', look: 'good', on: 'your yes'}, {k: 'row', icon: 'list', a: '4 services', b: 'Not added yet', look: 'plain', on: 'Nothing is', then: 'you tap', to: {a: '4 services', b: 'Added', look: 'good', icon: 'tick'}}, {k: 'button', icon: 'tick', text: 'Add', on: 'is added', tap: 'you tap', done: 'Added'}]}},
      {dock: 'Just tell', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'Haircut is now 450', on: 'Haircut is'}, {k: 'row', icon: 'pen', a: 'Haircut: ₹400', b: 'Old price', look: 'plain', on: 'Just tell'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Is this right?', blocks: [{k: 'row', icon: 'scissors', a: 'Haircut', b: '₹400 becomes ₹450', look: 'tint', on: 'the change', then: 'it is', to: {a: 'Haircut', b: '₹450', look: 'good', icon: 'tick'}}, {k: 'button', icon: 'tick', text: 'Yes', on: 'You say', tap: 'say yes', done: 'Done'}]}}},
};
