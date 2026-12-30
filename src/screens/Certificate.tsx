import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { bossesBeaten, currentCat, lessonsDone } from '../cats';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { BigButton, Card, Kicker, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { LESSONS } from '../content';
import { Go } from '../nav';
import { AppState, useApp } from '../state';
import { isCleared } from '../storyMode';
import { BRAND, radii, space } from '../theme';

/** The bosses of stages 0 to 18. The practice labs after them are extra. */
const BOSSES = 19;

export function certificateEarned(s: AppState) {
  return !!s.unlockAll || bossesBeaten(s) >= BOSSES || lessonsDone(s) >= LESSONS.length || isCleared(s, 'ian');
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function PawSeal() {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={72} height={72} viewBox="0 0 72 72">
        <Circle cx={36} cy={36} r={33} fill="#FFE39A" stroke="#D69B3A" strokeWidth={3} />
        <Circle cx={36} cy={36} r={26} fill="none" stroke="#D69B3A" strokeWidth={1.5} strokeDasharray="4 3" />
        <Circle cx={26} cy={28} r={4.5} fill="#8C4A9E" />
        <Circle cx={36} cy={23} r={4.5} fill="#8C4A9E" />
        <Circle cx={46} cy={28} r={4.5} fill="#8C4A9E" />
        <Path d="M25 42 Q36 30 47 42 Q49 50 36 50 Q23 50 25 42Z" fill="#8C4A9E" />
      </Svg>
    </View>
  );
}

export function CertificateScreen({ go }: { go: Go }) {
  const { state, colors } = useApp();
  const earned = certificateEarned(state);
  const learner = state.settings.name?.trim() || 'Data Analyst';
  const me = currentCat(state);
  const doneLessons = lessonsDone(state);
  const doneBosses = bossesBeaten(state);
  const storyDone = isCleared(state, 'ian');
  const issued = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const savePdf = async () => {
    const html = `<!DOCTYPE html><html><body style="margin:0;padding:32px;background:#FFF7FB;font-family:'Trebuchet MS',sans-serif;color:#2A1840;">
      <div style="max-width:760px;margin:0 auto;background:#FFFFFF;border:6px solid #D98AE6;border-radius:28px;padding:36px;box-shadow:0 8px 24px rgba(122,46,140,0.12);text-align:center;">
        <div style="border:2px dashed #F3B8E8;border-radius:20px;padding:28px;">
          <div style="font-size:16px;letter-spacing:3px;text-transform:uppercase;color:#9B4DB8;font-weight:bold;">🐾 Nekonalysis Academy 🐾</div>
          <h1 style="font-size:38px;color:#5D2473;margin:12px 0 6px;">Certificate of Purr-fection</h1>
          <p style="font-size:18px;color:#6E5A7B;margin:0 0 22px;">Proudly awarded to</p>
          <div style="font-size:36px;font-weight:bold;color:#2A1840;border-bottom:4px solid ${BRAND};display:inline-block;padding:0 24px 6px;margin-bottom:20px;">${esc(learner)}</div>
          <p style="font-size:18px;line-height:1.6;color:#443154;max-width:560px;margin:0 auto 24px;">
            For completing <strong>Nekonalysis</strong>—mastering Spreadsheets, SQL, Statistics, Python, Charts, Dashboards, Data Governance, and Real-World Data Analysis alongside Meng &amp; friends!
          </p>
          <div style="display:flex;justify-content:center;gap:24px;margin:20px 0 28px;font-size:15px;color:#5D2473;">
            <div style="background:#FFF2FA;padding:10px 18px;border-radius:14px;"><strong>${doneLessons}</strong> Lessons Completed</div>
            <div style="background:#FFF2FA;padding:10px 18px;border-radius:14px;"><strong>${doneBosses} / ${BOSSES}</strong> Bosses Beaten</div>
            <div style="background:#FFF2FA;padding:10px 18px;border-radius:14px;"><strong>${storyDone ? 'Cleared!' : 'In Progress'}</strong> Story Mode</div>
          </div>
          <div style="margin:20px auto;width:76px;height:76px;border-radius:50%;background:#FFE39A;border:3px solid #D69B3A;line-height:76px;font-size:34px;">🐾</div>
          <div style="display:flex;justify-content:space-between;margin-top:24px;padding-top:16px;border-top:2px solid #F4E6FA;font-size:14px;color:#7A6888;">
            <div>Signed by: <strong>Meng, Tori &amp; ${esc(me.name)}</strong></div>
            <div>Issued: <strong>${esc(issued)}</strong></div>
          </div>
        </div>
      </div>
    </body></html>`;
    try {
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Nekonalysis Certificate' });
      }
    } catch {}
  };

  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} backLabel="Home" />
      <Kicker icon="crown">Graduation</Kicker>
      <Txt v="h1">Cute Certificate</Txt>

      {earned ? (
        <>
          <Card
            tone="hero"
            style={{
              alignItems: 'center',
              gap: space.sm,
              borderWidth: 3,
              borderColor: '#D69B3A',
              borderRadius: radii.hero,
              padding: space.lg,
            }}
          >
            <Kicker icon="sparkle">Nekonalysis Academy</Kicker>
            <Txt v="h1" center>Certificate of Purr-fection</Txt>
            <Txt v="small" center color={colors.textMuted}>Proudly awarded to</Txt>
            <Txt v="h1" center color={colors.accent}>{learner}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4, marginVertical: space.xs }}>
              <Mascot cat="meng" mood="cheer" size={86} tapToMeow={false} paws={false} />
              <Mascot cat={me.id} mood="love" wear="crown" size={112} tapToMeow={false} />
              <Mascot cat="tori" mood="happy" size={86} tapToMeow={false} paws={false} />
            </View>
            <Txt center>
              For mastering Data Analysis—Spreadsheets, SQL, Statistics, Python, Charts, Dashboards, and Governance—with Meng &amp; friends!
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, marginTop: space.xs }}>
              <View style={{ backgroundColor: colors.surface, borderRadius: radii.chip, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Txt v="small" bold>{doneLessons} lessons</Txt>
              </View>
              <View style={{ backgroundColor: colors.surface, borderRadius: radii.chip, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Txt v="small" bold>{doneBosses} / {BOSSES} bosses</Txt>
              </View>
              {storyDone ? (
                <View style={{ backgroundColor: colors.surface, borderRadius: radii.chip, paddingHorizontal: 12, paddingVertical: 6 }}>
                  <Txt v="small" bold>Story Mode cleared</Txt>
                </View>
              ) : null}
            </View>
            <PawSeal />
            <Txt v="small" center color={colors.textMuted}>
              Signed with paw prints by Meng, Tori &amp; {me.name} · {issued}
            </Txt>
          </Card>
          <BigButton
            label="Save or Share Cute Certificate (PDF)"
            sub="Export a printable pastel certificate"
            icon="save"
            variant="primary"
            onPress={savePdf}
          />
        </>
      ) : (
        <Card style={{ gap: space.md, alignItems: 'center' }}>
          <Mascot cat="tori" mood="encourage" size={130} tapToMeow={false} />
          <Txt v="h2" center>Almost there, {learner}!</Txt>
          <Txt center color={colors.textMuted}>
            Finish the game to unlock your cute printable Certificate of Purr-fection! Complete any one of these milestones:
          </Txt>
          <View style={{ alignSelf: 'stretch', gap: space.xs }}>
            <Txt v="small" bold>Beat all {BOSSES} stage bosses ({doneBosses} of {BOSSES})</Txt>
            <ProgressBar value={doneBosses / BOSSES} height={12} label="Boss progress" />
          </View>
          <View style={{ alignSelf: 'stretch', gap: space.xs }}>
            <Txt v="small" bold>Finish all {LESSONS.length} lessons ({doneLessons} of {LESSONS.length})</Txt>
            <ProgressBar value={doneLessons / LESSONS.length} height={12} label="Lesson progress" />
          </View>
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
            <Icon name={storyDone ? 'check' : 'map'} size={22} color={storyDone ? colors.good : colors.accent} />
            <Txt v="small" bold>Or finish Story Mode (The Great Date Chase)</Txt>
          </View>
          <BigButton label="Keep learning" icon="play" variant="primary" onPress={() => go({ name: 'path' })} />
        </Card>
      )}
    </Screen>
  );
}
