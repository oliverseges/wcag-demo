import test from 'node:test';
import assert from 'node:assert/strict';
import { selectVoice } from '../src/reader.mjs';
import { documentHtml, renderMain } from '../src/render.mjs';
import { parseRoute } from '../src/routes.mjs';

test('voice selection respects effective language, explicit local fallback and missing support', () => {
  const voices = [
    { lang: 'en-US', name: 'English local', localService: true },
    { lang: 'fr-FR', name: 'French local', localService: true },
    { lang: 'ja-JP', name: 'Japanese remote', localService: false }
  ];
  assert.equal(selectVoice(voices, 'fr', 'en').voice.name, 'French local');
  assert.equal(selectVoice(voices, 'fr', 'en').fallback, false);
  assert.equal(selectVoice(voices, 'en', 'fr').voice.name, 'English local');
  assert.deepEqual(selectVoice(voices, 'ja', 'en'), { voice: voices[0], fallback: true });
  assert.deepEqual(selectVoice(voices, 'ja', 'ar'), { voice: null, fallback: true });
  assert.deepEqual(selectVoice([], 'en', 'en'), { voice: null, fallback: true });
});

test('X wrong-language and missing alternatives are confined to the venue, never the lab document', () => {
  const x = documentHtml(parseRoute('/ar/X'));
  const aaa = documentHtml(parseRoute('/ar/AAA'));
  assert.ok(x.includes('<html lang="ar" dir="rtl">'));
  assert.ok(x.includes('<div id="demo-surface" lang="en">'));
  assert.ok(aaa.includes('<div id="demo-surface" lang="ar">'));
  const xDetails = renderMain(parseRoute('/ar/X/events/paper-workshop'));
  const aaaDetails = renderMain(parseRoute('/ar/AAA/events/paper-workshop'));
  assert.ok(!xDetails.includes('lang="fr"'));
  assert.ok(aaaDetails.includes('lang="fr"'));
  assert.ok(aaaDetails.includes('lang="ja"'));
  assert.match(xDetails, /<img [^>]+src="\/assets\/paper.svg" {2}width=/);
  assert.match(aaaDetails, /<img [^>]+ alt="/);
});
