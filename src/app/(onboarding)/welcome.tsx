import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Brand } from '@/constants/theme';
import { useOnboarding } from '@/app/_layout';

const { width } = Dimensions.get('window');

type Slide = {
  key: string;
  image: any;
  isLogo?: boolean;
  title: string;
  titleAccent: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    key: 'welcome',
    image: require('@/assets/images/closehand.png'),
    isLogo: true,
    title: 'Trusted help, ',
    titleAccent: 'close at hand.',
    description:
      'CloseHand connects you with trusted local professionals for every home service need.',
  },
  {
    key: 'verified',
    image: require('@/assets/images/onboarding-verified.png'),
    title: 'Verified ',
    titleAccent: 'professionals.',
    description:
      'Every pro is vetted and reviewed, so you always know who is coming to your home.',
  },
  {
    key: 'book',
    image: require('@/assets/images/onboarding-book.png'),
    title: 'Book in ',
    titleAccent: 'seconds.',
    description:
      'Find, book, and pay for home services — reliably, on time, every time.',
  },
];

/** Button that gently scales down on press for tactile, premium feel. */
function PressableScale({
  onPress,
  style,
  children,
}: {
  onPress: () => void;
  style?: any;
  children: React.ReactNode;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(0.97)}
      onPressOut={() => animateTo(1)}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

/** Animated dot indicator that widens and fills when active. */
function Dot({ active }: { active: boolean }) {
  const widthAnim = useRef(new Animated.Value(active ? 22 : 8)).current;
  const opacityAnim = useRef(new Animated.Value(active ? 1 : 0.35)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(widthAnim, {
        toValue: active ? 22 : 8,
        duration: 240,
        useNativeDriver: false,
      }),
      Animated.timing(opacityAnim, {
        toValue: active ? 1 : 0.35,
        duration: 240,
        useNativeDriver: false,
      }),
    ]).start();
  }, [active]);

  return (
    <Animated.View
      style={[
        styles.dot,
        { width: widthAnim, opacity: opacityAnim },
      ]}
    />
  );
}

/** Soft glowing ring behind the logo so its white background reads as a badge, not a floating box. */
function LogoBackdrop() {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.6] });

  return (
    <>
      {/* outer ambient glow */}
      <Animated.View
        style={[
          styles.logoGlow,
          { transform: [{ scale: glowScale }], opacity: glowOpacity },
        ]}
      />
      {/* thin accent ring */}
      <View style={styles.logoRing} />
      {/* solid white badge matching the logo's own background */}
      <View style={styles.logoBadge} />
    </>
  );
}

/** Single slide with a soft entrance animation each time it becomes active. */
function SlideView({ item, active }: { item: Slide; active: boolean }) {
  const translateY = useRef(new Animated.Value(active ? 0 : 14)).current;
  const opacity = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    if (active) {
      translateY.setValue(14);
      opacity.setValue(0);
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View
        style={{ opacity, transform: [{ translateY }], alignItems: 'center' }}
      >
        <View style={[styles.illustrationWrap, item.isLogo && styles.logoWrap]}>
          {item.isLogo && <LogoBackdrop />}
          <Image
            source={item.image}
            style={item.isLogo ? styles.logoImage : styles.illustration}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>
          <Text style={styles.titleWhite}>{item.title}</Text>
          <Text style={styles.titleBlue}>{item.titleAccent}</Text>
        </Text>
        <View style={styles.underline} />

        <Text style={styles.description}>{item.description}</Text>
      </Animated.View>
    </View>
  );
}

export default function Welcome() {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);
  const { completeOnboarding } = useOnboarding();

  const finishOnboarding = async () => {
    await completeOnboarding();
    router.replace('/(onboarding)/role');
  };

  const goToIndex = (next: number) => {
    setIndex(next);
    listRef.current?.scrollToIndex({ index: next, animated: true });
  };

  const handleNext = () => {
    if (index < SLIDES.length - 1) {
      goToIndex(index + 1);
    } else {
      finishOnboarding();
    }
  };

  const handleSkip = () => {
    finishOnboarding();
  };

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(newIndex);
  };

  const isLast = index === SLIDES.length - 1;

  return (
    <LinearGradient
      colors={[Brand.primaryDark, '#0F2340', Brand.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Top bar: skip only */}
        <View style={styles.topBar}>
          <View />
          {!isLast && (
            <Pressable onPress={handleSkip} hitSlop={10} style={styles.skipButton}>
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          )}
        </View>

        {/* Slides */}
        <FlatList
          ref={listRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.key}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEnabled
          renderItem={({ item, index: i }) => (
            <SlideView item={item} active={i === index} />
          )}
        />

        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <Dot key={s.key} active={i === index} />
          ))}
        </View>

        {/* Bottom controls */}
        <View style={styles.bottomRow}>
          <PressableScale onPress={handleNext} style={styles.button}>
            <Text style={styles.buttonText}>
              {isLast ? 'Get Started' : 'Next'}
            </Text>
          </PressableScale>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const LOGO_SIZE = Math.min(width * 0.62, 280);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    marginBottom: 4,
    minHeight: 32,
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skipText: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: '#B0BAC6',
  },

  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  illustrationWrap: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  // Logo slide gets its own larger, responsive footprint
  logoWrap: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    marginBottom: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Ambient blue glow sitting behind everything
  logoGlow: {
    position: 'absolute',
    width: '112%',
    height: '112%',
    borderRadius: 9999,
    backgroundColor: Brand.secondaryBlue,
    shadowColor: Brand.secondaryBlue,
    shadowOpacity: 0.9,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },

  // Thin gold accent ring, echoes the underline/brand accent
  logoRing: {
    position: 'absolute',
    width: '96%',
    height: '96%',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: 'rgba(230,181,90,0.35)', // soft gold
  },

  // Solid white badge the same tone as the logo's own background,
  // so the PNG blends in rather than showing a hard rectangle edge
  logoBadge: {
    position: 'absolute',
    width: '86%',
    height: '86%',
    borderRadius: 9999,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  illustration: {
    width: '100%',
    height: '100%',
  },
  logoImage: {
    width: '78%',
    height: '78%',
  },

  title: {
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  titleWhite: {
    fontFamily: 'Poppins_700Bold',
    color: '#ffffff',
  },
  titleBlue: {
    fontFamily: 'Poppins_700Bold',
    color: Brand.secondaryBlue,
  },
  underline: {
    width: 64,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.accentOrange,
    marginTop: 14,
  },

  description: {
    fontSize: 17,
    fontFamily: 'Poppins_400Regular',
    textAlign: 'center',
    color: '#C3CCD8',
    marginTop: 20,
    lineHeight: 26,
    maxWidth: 300,
    letterSpacing: 0.1,
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    marginBottom: 28,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Brand.accentOrange,
  },

  bottomRow: {
    paddingHorizontal: 30,
  },
  button: {
    backgroundColor: Brand.primaryBlue,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: Brand.primaryBlue,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: 0.2,
  },
});