import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { DEMO_ITEMS, DEMO_MY_ITEMS } from '@/features/demo/data';
import { HomeItemTile } from '@/features/home';
import { ItemCard } from '@/features/items';
import { PopularProjects } from '@/features/projects';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';
import { spacing } from '@/theme';

const t = es.demo;

type Section = 'home' | 'explore' | 'myItems';

const SECTIONS = (['home', 'explore', 'myItems'] as const).map((value) => ({
  value,
  label: t.sections[value],
}));

const COLUMNS = 2;
const GRID_ROWS = Array.from({ length: Math.ceil(DEMO_ITEMS.length / COLUMNS) }, (_, index) =>
  DEMO_ITEMS.slice(index * COLUMNS, (index + 1) * COLUMNS),
);

/**
 * Vistas de ejemplo sin sesión: muestran cómo se ve la app con datos fijos, sin llamar a la API.
 * Cualquier intento de usar algo lleva al inicio de sesión (desde ahí se puede crear la cuenta).
 */
export function DemoScreen() {
  const router = useRouter();
  const [section, setSection] = useState<Section>('home');
  const requireAccount = () => router.push(routes.loginFromDemo);

  return (
    <Screen
      background="plain"
      footer={
        <View style={styles.actions}>
          <Button label={t.createAccount} onPress={() => router.push(routes.register)} />
          <Button label={t.signIn} variant="outline" onPress={() => router.push(routes.login)} />
        </View>
      }
    >
      <View>
        <AppText variant="title" accessibilityRole="header">
          {t.greeting}
        </AppText>
        <AppText color="muted">{es.inicio.question}</AppText>
      </View>
      <Banner variant="info" message={t.notice} />
      <SegmentedControl options={SECTIONS} value={section} onChange={setSection} />

      {section === 'home' ? (
        <>
          <Heading label={es.inicio.popularProjects} />
          <PopularProjects onSelect={requireAccount} />
          <Heading label={es.inicio.recent} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
          >
            {DEMO_ITEMS.map((item) => (
              <HomeItemTile key={item.id} item={item} onPress={requireAccount} />
            ))}
          </ScrollView>
        </>
      ) : section === 'explore' ? (
        <>
          <Heading label={t.exploreTitle} />
          {GRID_ROWS.map((row) => (
            <View key={row[0]?.id} style={styles.row}>
              {row.map((item) => (
                <ItemCard key={item.id} item={item} onPress={requireAccount} />
              ))}
            </View>
          ))}
        </>
      ) : (
        <>
          <Heading label={t.myItemsTitle} />
          {DEMO_MY_ITEMS.map((item) => (
            <ItemCard key={item.id} item={item} variant="row" onPress={requireAccount} />
          ))}
          <Button label={t.publish} icon="add" variant="secondary" onPress={requireAccount} />
        </>
      )}
    </Screen>
  );
}

function Heading({ label }: { label: string }) {
  return (
    <AppText variant="subheading" accessibilityRole="header">
      {label}
    </AppText>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.smd },
});
