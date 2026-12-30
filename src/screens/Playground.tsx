import React, { useState } from 'react';
import { View } from 'react-native';
import { PythonPlayground } from '../components/python';
import { SheetPlayground } from '../components/sheetPlay';
import { SqlPlayground } from '../components/sql';
import { BigButton, Screen, TopBar, Txt } from '../components/ui';
import { Go, Play } from '../nav';
import { space } from '../theme';

const TOOLS: { id: Play; name: string; icon: 'database' | 'code' | 'sheet' }[] = [
  { id: 'sheets', name: 'Sheets', icon: 'sheet' },
  { id: 'sql', name: 'SQL', icon: 'database' },
  { id: 'python', name: 'Python', icon: 'code' },
];

/** The three tools of a data analyst, to try things out in. Nothing here is graded. */
export function PlaygroundScreen({ go, start = 'sheets' }: { go: Go; start?: Play }) {
  const [tool, setTool] = useState<Play>(start);
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} />
      <Txt v="h1">Playground</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {TOOLS.map((t) => (
          <BigButton key={t.id} label={t.name} icon={t.icon} state={t.id === tool ? 'selected' : 'normal'} style={{ flexGrow: 1, flexBasis: 150 }} onPress={() => setTool(t.id)} />
        ))}
      </View>
      {tool === 'sql' ? <SqlPlayground /> : tool === 'python' ? <PythonPlayground /> : <SheetPlayground />}
    </Screen>
  );
}
