/** 26 December 2026. The first short reel: one idea, four lines, under 20 seconds. */
import type {Film} from '../spec.ts';
const AUTO = {card: 'AI automations\nfor businesses', badge: 'AI\nautomations', icon: 'bolt', on: 'AI automations', word: 'AUTOMATION'};

export const cancelled: Film = {
  project: 'website', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'Your five o’clock just cancelled. Now that hour is empty.', keys: ['just cancelled', 'empty']},
    {say: 'What if the next person waiting got a message straight away, and said yes?', keys: ['next person waiting', 'said yes']},
    {say: 'At Infinity Web and Apps, we build AI automations for jobs like this, for businesses in Bengaluru.', keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what happens when someone cancels.', keys: ['AUTOMATION']},
  ],
  story: {turn: 2, reply: 'I call people one by one.', service: AUTO, parts: [],
    hook: {k: 'one', p: {skin: 'note', title: 'Today (example)', blocks: [{k: 'row', icon: 'tick', a: '4 PM: Riya', b: 'Booked', look: 'good'}, {k: 'row', icon: 'tick', a: '5 PM: Neha', b: 'Booked', look: 'good', then: 'five', to: {a: '5 PM: Neha', b: 'Cancelled', look: 'bad', icon: 'cross'}}, {k: 'big', icon: 'clock', text: '5 PM: empty', look: 'bad', on: 'cancelled'}]}},
    promise: {k: 'one', p: {skin: 'note', title: 'Today (example)', blocks: [{k: 'row', icon: 'cross', a: '5 PM: empty', look: 'bad', then: 'said yes', to: {a: '5 PM: Asha', b: 'Booked', look: 'good', icon: 'tick'}}, {k: 'say', who: 'Your salon', text: '5 PM is free today. Want it?', on: 'waiting'}, {k: 'say', who: 'Asha', mine: true, text: 'Yes!', on: 'and said'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'chat', a: 'Empty slot?', b: 'Ask the next person', look: 'good', on: 'jobs'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}]}}},
};
