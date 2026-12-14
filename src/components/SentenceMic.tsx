import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

type SpeechLang = 'en-US' | 'pt-PT';

const LANGS: { id: SpeechLang; label: string; testID: string }[] = [
  { id: 'en-US', label: 'English', testID: 'speech-lang-en' },
  { id: 'pt-PT', label: 'Português', testID: 'speech-lang-pt' },
];

function deviceSpeechLang(): SpeechLang {
  const tag =
    Platform.OS === 'web' && typeof navigator !== 'undefined'
      ? navigator.language
      : Intl.DateTimeFormat().resolvedOptions().locale;
  return tag.toLowerCase().startsWith('pt') ? 'pt-PT' : 'en-US';
}

export function SentenceMic({
  sentence,
  onTranscript,
}: {
  sentence: string;
  onTranscript: (text: string) => void;
}) {
  const { colors } = useTheme();
  const onTranscriptRef = useRef(onTranscript);
  const heardRef = useRef<string | null>(null);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);
  const [available] = useState(() => {
    try {
      return ExpoSpeechRecognitionModule.isRecognitionAvailable();
    } catch {
      return false;
    }
  });
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<SpeechLang>(deviceSpeechLang);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        // Recognition was never started.
      }
    };
  }, []);

  useEffect(() => {
    if (heardRef.current != null && sentence !== heardRef.current) {
      heardRef.current = null;
      setNote(null);
    }
  }, [sentence]);

  useSpeechRecognitionEvent('start', () => {
    setListening(true);
    setNote(null);
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
  });

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript?.replace(/\s+/g, ' ').trim();
    if (!text) return;
    heardRef.current = text;
    onTranscriptRef.current(text);
    if (event.isFinal) setNote('Heard. Edit the sentence, then save.');
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    if (event.error === 'aborted') return;
    if (event.error === 'no-speech') {
      setNote('No speech heard. Try again, or type the sentence.');
      return;
    }
    if (event.error === 'not-allowed') {
      setNote('Speech is off. Type the sentence instead.');
      return;
    }
    setNote('Speech did not catch that. You can type the sentence.');
  });

  if (!available) return null;

  const toggle = async () => {
    if (listening) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    setNote(null);
    if (Platform.OS !== 'web') {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setNote('Speech is off. Type the sentence instead.');
        return;
      }
    }
    ExpoSpeechRecognitionModule.start({
      lang,
      interimResults: true,
      continuous: false,
      maxAlternatives: 1,
    });
  };

  const pickLang = (next: SpeechLang) => {
    setLang(next);
    if (listening) ExpoSpeechRecognitionModule.stop();
  };

  const status = listening ? 'Listening. The words land in the sentence so you can edit them.' : note;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listening ? 'Stop listening' : 'Speak a sentence'}
          accessibilityState={{ selected: listening }}
          testID="mic-button"
          onPress={() => {
            void toggle();
          }}
          style={[styles.mic, { backgroundColor: listening ? colors.coral : colors.button }]}
        >
          <Text style={[styles.micLabel, { color: listening ? colors.onCoral : colors.onButton }]}>
            {listening ? 'Stop' : 'Speak'}
          </Text>
        </Pressable>
        <View accessibilityRole="radiogroup" style={styles.langs}>
          {LANGS.map((option) => {
            const selected = lang === option.id;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected, selected }}
                accessibilityLabel={`${option.label} speech`}
                testID={option.testID}
                onPress={() => pickLang(option.id)}
                style={[
                  styles.lang,
                  {
                    backgroundColor: selected ? colors.card : colors.chip,
                    borderColor: selected ? colors.ink : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: colors.ink, fontWeight: '600', fontSize: 14 }}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {status ? (
        <Text testID="speech-status" style={[styles.status, { color: colors.muted }]}>
          {status}
        </Text>
      ) : (
        <Text style={[styles.status, { color: colors.faint }]}>English or Portuguese. Edit the sentence before you save.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mic: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  langs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lang: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: {
    fontSize: 13,
    lineHeight: 18,
  },
});
