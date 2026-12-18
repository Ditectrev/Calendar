import { StyleSheet, View } from 'react-native';

export function ListTabIcon({ color }: { color: string }) {
  return (
    <View style={styles.list}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={styles.listRow}>
          <View style={[styles.bullet, { backgroundColor: color }]} />
          <View style={[styles.bar, { backgroundColor: color }]} />
        </View>
      ))}
    </View>
  );
}

export function CalendarTabIcon({ color }: { color: string }) {
  return (
    <View style={styles.calendar}>
      <View style={[styles.ring, styles.ringLeft, { backgroundColor: color }]} />
      <View style={[styles.ring, styles.ringRight, { backgroundColor: color }]} />
      <View style={[styles.sheet, { borderColor: color }]}>
        <View style={[styles.band, { backgroundColor: color }]} />
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((cell) => (
            <View key={cell} style={[styles.cell, { backgroundColor: color }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: 26,
    height: 20,
    justifyContent: 'space-between',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 1,
  },
  bar: {
    flex: 1,
    height: 3,
    borderRadius: 1.5,
  },
  calendar: {
    width: 26,
    height: 26,
  },
  ring: {
    position: 'absolute',
    top: 0,
    width: 3,
    height: 7,
    borderRadius: 1.5,
    zIndex: 1,
  },
  ringLeft: {
    left: 5,
  },
  ringRight: {
    right: 5,
  },
  sheet: {
    position: 'absolute',
    top: 3,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  band: {
    height: 6,
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 2,
  },
  cell: {
    width: 4,
    height: 4,
    borderRadius: 1,
  },
});
