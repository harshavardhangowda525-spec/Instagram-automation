/** 29 December 2026. One choice reel on each account, one with Hindi, and two tied to this week. Short and long slots are swapped again. The reasons are in config/plans/2026-12-29.md. */
import type {Film, Story} from '../spec.ts';
const AUTO = {card: 'AI automations\nfor businesses', badge: 'AI\nautomations', icon: 'bolt', on: 'AI automations', word: 'AUTOMATION'}, APP = {card: 'Mobile apps\nfor businesses', badge: 'Mobile\napps', icon: 'phone', on: 'mobile apps', word: 'APP'};
const ORBIT: Story['promise'] = {k: 'orbit', name: 'Orbit', team: 'AI team', soon: 'coming soon'}, WE = 'We are Infinity Web and Apps.';

export const classMoved: Film = {
  project: 'website', shop: {name: 'Example dance class', kind: 'Class'},
  parts: [{title: 'A change', ask: 'Write it\nonce', icon: 'pen'}, {title: 'The seats', ask: 'How many\nseats left?', icon: 'chair'}, {title: 'The waiting list', ask: 'Who is\nnext?', icon: 'list'}, {title: 'Who is coming', ask: 'Yes or no,\nin one tap', icon: 'tick'}],
  beats: [
    {say: 'The class moved to six. You told only half of them.', keys: ['moved to six', 'only half']},
    {say: 'Here are four jobs one app could do for your classes.', keys: ['four jobs', 'one app']},
    {say: 'Because you called ten people. Five never picked up. And they came at five.', keys: ['ten people', 'Five never', 'at five']},
    {say: 'One. A change. You write it once, and it goes to everyone in that batch.', keys: ['write it once', 'everyone']},
    {say: 'Two. The seats. They see how many are left, before they ask you.', keys: ['The seats', 'how many are left']},
    {say: 'Three. The waiting list. Someone cancels, and the next person is asked.', keys: ['waiting list', 'the next person']},
    {say: 'Four. Who is coming. They tap yes or no, and you see the list.', keys: ['Who is coming', 'yes or no']},
    {say: 'You teach. The app passes it on. At Infinity Web and Apps, we build mobile apps for businesses in Bengaluru.', keys: ['You teach', 'mobile apps']},
    {say: 'Send us a message that says APP, and tell us what classes you run.', keys: ['APP']},
  ],
  story: {turn: 0, reply: 'Dance, three batches.', service: APP, aside: {icon: 'person', text: 'One message,\nall ten know'}, last: {skin: 'phone', title: 'Your class app', blocks: [{k: 'row', icon: 'tick', a: 'Time change sent', look: 'good'}, {k: 'row', icon: 'chair', a: 'Evening: 2 seats', look: 'tint'}, {k: 'row', icon: 'person', a: '8 are coming', look: 'good'}]},
    hook: {k: 'draw', art: 'moved', on: 'only half'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'note', title: 'By phone (example)', blocks: [{k: 'row', icon: 'call', a: '5 told', look: 'good', on: 'ten people'}, {k: 'row', icon: 'cross', a: '5 did not pick up', look: 'bad', on: 'Five never'}, {k: 'row', icon: 'clock', a: 'They came at 5', look: 'bad', on: 'they came'}]}},
    parts: [
      {dock: 'You write', p: {skin: 'phone', title: 'Your class app', blocks: [{k: 'say', who: 'You', mine: true, text: 'Today’s class is at 6', on: 'You write'}, {k: 'toast', icon: 'bell', title: 'Evening batch', text: 'Class is at 6 today', on: 'it goes'}, {k: 'row', icon: 'tick', a: 'Sent to all ten', look: 'good', on: 'everyone'}]}},
      {dock: 'They see', p: {skin: 'phone', title: 'Your class app', blocks: [{k: 'row', icon: 'moon', a: 'Evening, 6 PM', b: '2 seats left', look: 'good', on: 'They see'}, {k: 'row', icon: 'sun', a: 'Morning, 7 AM', b: 'Full', look: 'bad', on: 'are left'}]}},
      {dock: 'Someone cancels', p: {skin: 'phone', title: 'Your class app', blocks: [{k: 'row', icon: 'cross', a: 'Asha cancelled', look: 'bad', on: 'Someone cancels'}, {k: 'toast', icon: 'bell', title: 'To Kiran, next in line', text: 'A seat is free. Want it?', on: 'the next'}]}},
      {dock: 'They tap', p: {skin: 'phone', title: 'Coming today?', blocks: [{k: 'row', icon: 'tick', a: 'Meena: yes', look: 'good', on: 'They tap'}, {k: 'row', icon: 'tick', a: 'Ravi: yes', look: 'good', on: 'tap yes'}, {k: 'row', icon: 'cross', a: 'Divya: no', look: 'bad', on: 'or no'}, {k: 'row', icon: 'list', a: 'Your list is ready', look: 'tint', on: 'you see'}]}},
    ]},
};
export const twoContacts: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'Two shops. Two contact pages. Which one would you message?', keys: ['Two contact pages', 'Which one']},
    {say: 'Shop A wants seven answers first. Shop B has one button. Which one is yours?', keys: ['seven answers', 'one button']},
    {say: `${WE} We build websites for small businesses in Bengaluru, for ₹10,000.`, keys: ['Infinity Web and Apps', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us, A or B.', keys: ['WEBSITE', 'A or B']},
  ],
  story: {turn: 1, reply: 'B. One button.', parts: [], hook: {k: 'draw', art: 'contact', on: 'Which one'},
    promise: {k: 'two', l: {skin: 'site', title: 'Shop A', blocks: [{k: 'row', icon: 'person', a: 'Your name *', look: 'bad'}, {k: 'row', icon: 'rupee', a: 'Your budget *', look: 'bad', on: 'seven answers'}, {k: 'row', icon: 'pin', a: 'Your city *', look: 'bad', on: 'answers first'}, {k: 'row', icon: 'list', a: '4 more to fill', look: 'bad', on: 'first'}]}, r: {skin: 'site', title: 'Shop B', blocks: [{k: 'big', icon: 'chat', text: 'Ask us anything', look: 'good'}, {k: 'button', icon: 'chat', text: 'Message us', on: 'Shop B', tap: 'one button', done: 'Message opened'}, {k: 'row', icon: 'tick', a: 'Nothing to fill', look: 'good', on: 'button'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'globe', text: 'Websites', look: 'tint'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}, {k: 'row', icon: 'rupee', a: '₹10,000', look: 'good', on: '₹10,000'}]}}},
};
export const noFlour: Film = {
  project: 'website', shop: {name: 'Example bakery', kind: 'Bakery'},
  parts: [{title: 'Your limit', ask: 'How low is\ntoo low?', icon: 'pen'}, {title: 'The count', ask: 'What is\nleft?', icon: 'book'}, {title: 'The order', ask: 'The order,\nwritten', icon: 'note'}, {title: 'Your yes', ask: 'You check,\nthen send', icon: 'tick'}],
  beats: [
    {say: 'No flour this morning. Nobody sent the order.', keys: ['No flour', 'Nobody sent']},
    {say: 'Here is how an AI automation could write that order for you.', keys: ['AI automation', 'that order']},
    {say: 'Because you remember it at midnight. And your supplier is asleep.', keys: ['at midnight', 'is asleep']},
    {say: 'One. Your limit. You decide how much flour is too little.', keys: ['Your limit', 'too little']},
    {say: 'Two. The count. Every evening, someone types what is left.', keys: ['The count', 'what is left']},
    {say: 'Three. The order. If it is low, the order is written for you.', keys: ['The order', 'is written']},
    {say: 'Four. Your yes. You check it, tap once, and it goes to your supplier.', keys: ['Your yes', 'your supplier']},
    {say: 'You still decide. You just stop remembering. At Infinity Web and Apps, we build AI automations for businesses in Bengaluru.', keys: ['You still decide', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what you always run out of.', keys: ['AUTOMATION']},
  ],
  story: {turn: 2, reply: 'Milk. Every Sunday.', service: AUTO, aside: {icon: 'tick', text: 'You decide.\nIt remembers.'}, last: {skin: 'note', title: 'Tonight (example)', blocks: [{k: 'row', icon: 'bag', a: 'Flour: 4 kg left', look: 'bad'}, {k: 'row', icon: 'note', a: 'Order written', look: 'tint'}, {k: 'row', icon: 'tick', a: 'You said yes', look: 'good'}, {k: 'row', icon: 'chat', a: 'Sent to supplier', look: 'good'}]},
    hook: {k: 'draw', art: 'flour', on: 'Nobody sent'},
    promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'phone', title: 'Midnight (example)', blocks: [{k: 'say', who: 'You, 12:10 AM', mine: true, text: '20 kg flour, please?', on: 'you remember'}, {k: 'row', icon: 'moon', a: 'No reply', b: 'Supplier is asleep', look: 'bad', on: 'your supplier'}]}},
    parts: [
      {dock: 'You decide', p: {skin: 'note', title: 'Your limits', blocks: [{k: 'row', icon: 'bag', a: 'Flour', b: 'Order below 10 kg', look: 'tint', on: 'You decide'}, {k: 'row', icon: 'cup', a: 'Milk', b: 'Order below 5 litres', look: 'tint', on: 'is too'}]}},
      {dock: 'Every evening', p: {skin: 'phone', title: 'What is left?', blocks: [{k: 'say', who: 'Asked at 8 PM', text: 'How much flour is left?', on: 'Every evening'}, {k: 'say', who: 'Your helper', mine: true, text: '4 kg', on: 'someone types'}, {k: 'row', icon: 'cross', a: '4 kg: too low', look: 'bad', on: 'is left'}]}},
      {dock: 'If it', p: {skin: 'note', title: 'Order, written', blocks: [{k: 'row', icon: 'bag', a: 'Flour: 4 kg left', b: 'Your limit: 10 kg', look: 'bad', on: 'If it'}, {k: 'sum', title: 'To your supplier', rows: [['Flour', '20 kg'], ['Bring it', 'Tomorrow, 7 AM']], on: 'the order is'}]}},
      {dock: 'You check', p: {skin: 'phone', title: 'Order, ready', blocks: [{k: 'sum', title: 'To your supplier', rows: [['Flour', '20 kg'], ['Bring it', 'Tomorrow, 7 AM']], on: 'You check'}, {k: 'button', icon: 'tick', text: 'Yes, send it', on: 'check it', tap: 'tap once', done: 'Sent'}]}},
    ]},
};
export const birthdayLate: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'Your best customer had a birthday yesterday. You remembered today.', keys: ['best customer', 'remembered today']},
    {say: 'What if a small list told you the day before? The name, the date, and a wish, ready for you to send.', keys: ['the day before', 'a wish', 'you to send']},
    {say: `${WE} We build AI automations for businesses in Bengaluru.`, keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us which dates you forget.', keys: ['AUTOMATION']},
  ],
  story: {turn: 3, reply: 'Birthdays. All of them.', service: AUTO, parts: [], hook: {k: 'draw', art: 'bday', on: 'You remembered'},
    promise: {k: 'one', p: {skin: 'phone', title: 'The day before', blocks: [{k: 'toast', icon: 'bell', title: 'Tomorrow, 28 December', text: 'Riya’s birthday', on: 'told you'}, {k: 'say', who: 'Written for you', mine: true, text: 'Happy birthday, Riya!', on: 'a wish'}, {k: 'button', icon: 'chat', text: 'Send it', on: 'ready', tap: 'to send', done: 'Sent'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'calendar', a: 'Told the day before', look: 'good', on: 'We build'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}]}}},
};
export const whileAsleep: Film = {
  project: 'website', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'What you do', ask: 'What do\nyou do?', icon: 'search'}, {title: 'What it costs', ask: 'What does\nit cost?', icon: 'rupee'}, {title: 'Your timings', ask: 'Open\ntomorrow?', icon: 'clock'}, {title: 'How to ask', ask: 'How do\nI ask?', icon: 'chat'}],
  beats: [
    {say: 'Eleven at night. Someone opens your website. You are asleep.', keys: ['Eleven at night', 'You are asleep']},
    {say: 'Can the page answer them without you? Ask it these four questions.', keys: ['without you', 'four questions']},
    {say: 'Because people look when they are free. And by then, you may be closed.', keys: ['they are free', 'closed']},
    {say: 'One. What do you do? Say it in the first line, in plain words.', keys: ['What do you do', 'the first line']},
    {say: 'Two. What does it cost? Put a price, or a starting price.', keys: ['it cost', 'a starting price']},
    {say: 'Three. Are you open tomorrow? Show your timings, day by day.', keys: ['open tomorrow', 'your timings']},
    {say: 'Four. How do I ask? One button. Their message waits for you till morning.', keys: ['How do I ask', 'One button', 'till morning']},
    {say: 'Open your page tonight, and try all four. At Infinity Web and Apps, we build websites for small businesses in Bengaluru, for ₹10,000.', keys: ['tonight', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us which one your page cannot answer.', keys: ['WEBSITE']},
  ],
  story: {turn: 0, reply: 'My page has no prices.', aside: {icon: 'moon', text: 'Try it tonight,\non your own page'}, last: {skin: 'site', title: 'Glow Salon', blocks: [{k: 'hero', text: 'Haircuts and\nhair spa'}, {k: 'row', icon: 'rupee', a: 'Haircut from ₹400', look: 'tint'}, {k: 'row', icon: 'clock', a: 'Tomorrow: 10 to 8', look: 'tint'}, {k: 'button', icon: 'chat', text: 'Message us'}]},
    hook: {k: 'draw', art: 'asleep', on: 'You are'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'note', title: 'One day (example)', blocks: [{k: 'row', icon: 'sun', a: 'Day: they work', look: 'plain', on: 'people look'}, {k: 'row', icon: 'phone', a: '11 PM: they look', look: 'tint', on: 'they are'}, {k: 'row', icon: 'moon', a: '11 PM: you sleep', look: 'bad', on: 'you may'}]}},
    parts: [
      {dock: 'Say it', p: {skin: 'site', title: 'Glow Salon', blocks: [{k: 'row', icon: 'star', a: 'Welcome!', b: 'But what do you do?', look: 'bad', on: 'Say it', then: 'the first', to: {a: 'Haircuts and hair spa', b: 'Clear in one line', look: 'good', icon: 'scissors'}}, {k: 'photos', icons: ['scissors', 'star', 'heart'], on: 'in plain'}]}},
      {dock: 'Put a', p: {skin: 'site', title: 'Glow Salon', blocks: [{k: 'row', icon: 'scissors', a: 'Haircut', b: '₹400', look: 'good', on: 'Put a'}, {k: 'row', icon: 'heart', a: 'Hair spa', b: 'From ₹900', look: 'good', on: 'a starting'}]}},
      {dock: 'Show your', p: {skin: 'site', title: 'Glow Salon', blocks: [{k: 'sum', title: 'Timings', rows: [['Tuesday', '10 to 8'], ['Wednesday', '10 to 8'], ['Thursday', '10 to 6'], ['Friday', 'Closed']], on: 'Show your'}]}},
      {dock: 'One button', p: {skin: 'site', title: 'Glow Salon', blocks: [{k: 'button', icon: 'chat', text: 'Message us', on: 'One button', tap: 'button', done: 'Message sent'}, {k: 'say', who: 'Customer, 11 PM', text: 'A haircut tomorrow?', on: 'Their message'}, {k: 'row', icon: 'sun', a: 'You read it at 9 AM', look: 'good', on: 'till morning'}]}},
    ]},
};

export const closedFriday: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'Say it once', ask: 'Say it\nonce', icon: 'chat'}, {title: 'Who is booked', ask: 'Who is\nbooked?', icon: 'calendar'}, {title: 'Tell them', ask: 'Tell them,\nin one tap', icon: 'bell'}, {title: 'Your yes', ask: 'You save.\nIt is done', icon: 'tick'}],
  beats: [
    {say: 'You are closed this Friday. But three people are booked.', keys: ['closed this Friday', 'three people']},
    {say: 'Just tell Orbit. Orbit is an AI team for small businesses, coming soon.', keys: ['Just tell Orbit', 'AI team', 'coming soon']},
    {say: 'Because you put a note on the door. And the diary still says, come in.', keys: ['on the door', 'the diary']},
    {say: 'First, you say it once. We are closed on Friday.', keys: ['say it once', 'closed on Friday']},
    {say: 'Then Orbit shows you who is booked that day. By name, and by time.', keys: ['who is booked', 'By name', 'by time']},
    {say: 'Next, you pick who gets a message. The words are ready for you.', keys: ['a message', 'are ready']},
    {say: 'You tap save. The messages go out, and Friday takes no new bookings.', keys: ['tap save', 'no new bookings']},
    {say: 'Someone asks about Friday? Aria tells them you are closed.', keys: ['about Friday', 'Aria', 'you are closed']},
    {say: 'Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 1, hook: {k: 'draw', art: 'shut', on: 'three people'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'note', title: 'Friday (example)', blocks: [{k: 'row', icon: 'door', a: 'Door: closed', look: 'good', on: 'on the'}, {k: 'row', icon: 'book', a: 'Diary: 3 visits', b: '11 AM, 2 PM, 4 PM', look: 'bad', on: 'the diary'}]}},
    parts: [
      {dock: 'We are', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'We are closed on Friday', on: 'We are'}, {k: 'row', icon: 'calendar', a: 'Friday: closed', b: 'Not saved yet', look: 'tint', on: 'on Friday'}]}},
      {dock: 'who is', p: {skin: 'orbit', title: 'Booked on Friday', blocks: [{k: 'row', icon: 'person', a: 'Riya, 11 AM', look: 'tint', on: 'who is'}, {k: 'row', icon: 'person', a: 'Kiran, 2 PM', look: 'tint', on: 'that day'}, {k: 'row', icon: 'person', a: 'Asha, 4 PM', look: 'tint', on: 'By name'}]}},
      {dock: 'you pick', p: {skin: 'orbit', title: 'Booked on Friday', blocks: [{k: 'button', icon: 'chat', text: 'Message all', on: 'you pick', tap: 'a message', done: 'All 3 picked'}, {k: 'say', who: 'To Kiran, written for you', mine: true, text: 'Sorry! We are closed on Friday. Which day suits you?', on: 'The words'}]}},
      {dock: 'You tap', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'button', icon: 'tick', text: 'Save', on: 'You tap', tap: 'save', done: 'Saved'}, {k: 'row', icon: 'chat', a: '3 messages sent', look: 'good', on: 'The messages'}, {k: 'row', icon: 'calendar', a: 'Friday: closed', b: 'No new bookings', look: 'good', on: 'Friday takes'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Customer', text: 'Are you open on Friday?', on: 'Someone asks'}, {k: 'say', who: 'Aria', mine: true, text: 'We are closed on Friday. Is Saturday okay?', on: 'Aria tells'}]}}},
};
export const howMuch: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'How much is a haircut? Two shops reply. Which one would you book?', keys: ['How much', 'Which one']},
    {say: 'Aria replies like B. The price from your list, your free times, and one easy question.', keys: ['Aria', 'like B', 'free times']},
    {say: 'Aria is the front desk in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'So, A or B? Tell us in the comments, and follow us.', keys: ['A or B', 'follow us']},
  ],
  story: {turn: 2, icons: ['chat', 'rupee', 'clock', 'calendar'], parts: [], hook: {k: 'draw', art: 'replies', on: 'Which one'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Customer', text: 'How much is a haircut?'}, {k: 'say', who: 'Aria', mine: true, text: 'It is ₹400. 5 PM or 6 PM today?', on: 'The price'}, {k: 'row', icon: 'list', a: '₹400: your list', look: 'good', on: 'your list'}, {k: 'row', icon: 'clock', a: '5 and 6 PM: free', look: 'good', on: 'free times'}]}},
    problem: ORBIT},
};
export const rentDue: Film = {
  project: 'orbit', shop: {name: 'Example shop', kind: 'Shop'},
  parts: [{title: 'Your bills', ask: 'A photo of\neach bill', icon: 'camera'}, {title: 'Every month', ask: 'Which ones\ncome back?', icon: 'repeat'}, {title: '3 days before', ask: 'Three days\nbefore', icon: 'bell'}, {title: 'Coming up', ask: 'What is\ncoming?', icon: 'calendar'}],
  beats: [
    {say: 'The rent is due today. You remembered just now.', keys: ['due today', 'just now']},
    {say: 'Khata can tell you earlier. Khata keeps the books in Orbit, an AI team for small businesses, coming soon.', keys: ['Khata', 'earlier', 'Orbit', 'AI team', 'coming soon']},
    {say: 'Because the rent, the internet and the electricity all come on different days.', keys: ['the rent', 'different days']},
    {say: 'First, your bills. Take a photo of each one, and check it.', keys: ['your bills', 'a photo']},
    {say: 'Then, Khata spots the ones that come back every month.', keys: ['Khata spots', 'every month']},
    {say: 'Three days before, you get a reminder. Who, how much, and when.', keys: ['Three days before', 'a reminder']},
    {say: 'And on one page, you see what is coming up next.', keys: ['one page', 'coming up']},
    {say: 'Khata does not pay it. You do. Add that bill, and it moves to next month.', keys: ['You do', 'next month']},
    {say: 'Khata, by Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 3, hook: {k: 'draw', art: 'rent', on: 'just now'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'note', title: 'Every month (example)', blocks: [{k: 'row', icon: 'door', a: 'Rent: the 1st', look: 'bad', on: 'the rent'}, {k: 'row', icon: 'globe', a: 'Internet: the 12th', look: 'bad', on: 'the internet'}, {k: 'row', icon: 'bolt', a: 'Electricity: the 20th', look: 'bad', on: 'the electricity'}]}},
    parts: [
      {dock: 'Take a', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'big', icon: 'camera', text: 'Rent bill, December', look: 'tint', on: 'Take a'}, {k: 'row', icon: 'rupee', a: '₹18,000', b: 'Read from the photo', look: 'plain', on: 'each one', then: 'check it', to: {a: '₹18,000', b: 'You checked it', look: 'good', icon: 'tick'}}]}},
      {dock: 'Khata spots', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'row', icon: 'door', a: 'Rent', b: 'November and December', look: 'tint', on: 'Khata spots'}, {k: 'row', icon: 'repeat', a: 'Comes every month', b: 'Around the 1st', look: 'good', on: 'come back'}]}},
      {dock: 'you get', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'toast', icon: 'bell', title: '29 December', text: 'Rent, about ₹18,000, is due on 1 January', on: 'you get'}, {k: 'row', icon: 'clock', a: '3 days to go', look: 'good', on: 'and when'}]}},
      {dock: 'you see', p: {skin: 'orbit', title: 'Bills coming up', blocks: [{k: 'row', icon: 'door', a: 'Rent: 1 January', b: 'About ₹18,000', look: 'tint', on: 'you see'}, {k: 'row', icon: 'globe', a: 'Internet: 12 January', b: 'About ₹1,200', look: 'tint', on: 'what is'}, {k: 'row', icon: 'bolt', a: 'Power: 20 January', b: 'About ₹2,400', look: 'tint', on: 'coming up'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'row', icon: 'person', a: 'You paid the rent', look: 'good', on: 'You do'}, {k: 'row', icon: 'camera', a: 'January bill added', look: 'good', on: 'Add that'}, {k: 'row', icon: 'calendar', a: 'Rent: 1 January', look: 'tint', on: 'Khata does', then: 'it moves', to: {a: 'Rent: 1 February', look: 'tint', icon: 'calendar'}}]}}},
};
export const freeSaturday: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'Saturday, three o’clock. And nobody is booked.', keys: ['three o’clock', 'nobody is']},
    {say: 'Spark is an agent we are planning. It will suggest an offer for that hour, write it, and wait for your yes.', keys: ['Spark', 'planning', 'an offer', 'your yes']},
    {say: 'It will join Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'What would you offer at three? Tell us in the comments, and follow us.', keys: ['you offer', 'follow us']},
  ],
  story: {turn: 0, icons: ['calendar', 'gift', 'pen', 'tick'], parts: [], hook: {k: 'draw', art: 'gap', on: 'nobody is'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Spark, planned', blocks: [{k: 'row', icon: 'clock', a: 'Saturday, 3 PM', b: 'Free', look: 'bad'}, {k: 'toast', icon: 'gift', title: 'An idea for you', text: 'Haircut and hair spa', on: 'an offer'}, {k: 'row', icon: 'pen', a: 'Post, written', look: 'tint', on: 'write it'}, {k: 'button', icon: 'tick', text: 'Yes, use it', on: 'and wait'}]}},
    problem: ORBIT},
};
export const hindiAtNight: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'Late at night, she asks in Hindi. Your shop is closed.', keys: ['in Hindi', 'is closed']},
    {say: 'Aria can answer on your website. In Hindi, with a time for tomorrow. She says yes, and it is booked.', keys: ['Aria', 'In Hindi', 'it is booked']},
    {say: 'Aria is the front desk in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'She asks her way. Aria answers her way. Follow us, and see it first.', keys: ['her way', 'Follow us']},
  ],
  story: {turn: 1, icons: ['moon', 'chat', 'clock', 'calendar'], parts: [], hook: {k: 'draw', art: 'hindi', on: 'Your shop'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Neha: any time tomorrow?', text: 'कल सुबह समय है?'}, {k: 'say', who: 'Aria: yes, 11 is free', mine: true, text: 'हाँ, 11 बजे खाली है।', on: 'In Hindi'}, {k: 'say', who: 'Neha: yes, book it', text: 'हाँ, बुक कर दो', on: 'She says'}, {k: 'row', icon: 'tick', a: 'Neha, 11 AM', look: 'good', on: 'it is'}]}},
    problem: ORBIT},
};
