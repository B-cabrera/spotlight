import { View, Text, Pressable } from 'react-native';
import { TERTIARY_COLOR } from '@/globalStyles';
import { ScrollView } from 'react-native';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions } from 'react-native';
import { AudioPlayer } from 'expo-audio';
import AudioTrimmerRectangle from './AudioTrimmerRectangle';
import { debounce } from 'radash';
import Feather from '@expo/vector-icons/Feather';
import { Button } from '@/components/ui/button';
import { Text as UIText } from '@/components/ui/text';

type SnippetTrimmerProps = {
  player: AudioPlayer;
  duration: number;
  goBack: () => void;
  trimSnippet: (startTime: number, endTime: number) => void;
};

export const SNIPPET_LENGTH_IN_SECONDS = 15;
const windowWidth = Dimensions.get('window').width;
const PIXELS_PER_SECOND = windowWidth / 2 / 15;
const BLIP_GAP = PIXELS_PER_SECOND * 0.3;
const trimmerBoxWidth = PIXELS_PER_SECOND * SNIPPET_LENGTH_IN_SECONDS;
const blipWidth = PIXELS_PER_SECOND / 2 - BLIP_GAP;
const SCROLL_PADDING = trimmerBoxWidth / 2;

export default function SnippetTrimmer({
  player,
  duration,
  goBack,
  trimSnippet,
}: SnippetTrimmerProps) {
  const [startTime, setStartTime] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRenderRef = useRef(true);
  const debouncedPlay = useCallback(
    debounce({ delay: 1000 }, (time: number) => {
      playAudioFrom(time);
      setIsMoving(false);
    }),
    [],
  );

  useEffect(() => {
    if (isFirstRenderRef.current) {
      playAudioFrom(0);
      isFirstRenderRef.current = false;
    } else {
      debouncedPlay(startTime);
    }
  }, [startTime]);

  return (
    <View style={{ flex: 1, justifyContent: 'space-around' }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Text
          style={{
            fontSize: 32,
            letterSpacing: 2,
            fontFamily: 'Montserrat-SemiBold',
            color: TERTIARY_COLOR,
          }}
        >
          Audio too long, choose the best 15 seconds!
        </Text>
      </View>
      <View>
        <Text
          style={{
            fontSize: 40,
            letterSpacing: 2,
            fontFamily: 'Montserrat-SemiBold',
            color: TERTIARY_COLOR,
            textAlign: 'center',
          }}
        >
          {formatTime(startTime)}
        </Text>
        <Text
          style={{
            fontSize: 20,
            letterSpacing: 2,
            fontFamily: 'Montserrat-SemiBold',
            color: TERTIARY_COLOR,
            textAlign: 'center',
          }}
        >
          {formatTime(player.currentTime)}
        </Text>
      </View>
      <View
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 60,
        }}
      >
        <Pressable
          onPress={() => {
            if (player.playing) {
              player.pause();
              clearTimeout(timeoutRef.current ?? undefined);
            } else {
              resumePlaying();
            }
          }}
        >
          {player.playing ? (
            <Feather name="pause-circle" size={60} color="white" />
          ) : (
            <Feather name="play-circle" size={60} color="white" />
          )}
        </Pressable>
        <View
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 20,
          }}
        >
          <Button
            onPress={() => {
              player.pause();
              clearTimeout(timeoutRef.current ?? undefined);
              trimSnippet(startTime, startTime + SNIPPET_LENGTH_IN_SECONDS);
            }}
          >
            <UIText>Trim</UIText>
          </Button>
          <Button
            onPress={() => {
              clearTimeout(timeoutRef.current ?? undefined);
              player.pause();
              goBack();
            }}
            variant="tertiary"
          >
            <UIText>Back</UIText>
          </Button>
        </View>
      </View>
      <View style={{ display: 'flex', alignItems: 'center', height: '10%', width: '100%' }}>
        <ScrollView
          showsHorizontalScrollIndicator={false}
          horizontal={true}
          contentContainerStyle={{ paddingLeft: SCROLL_PADDING, paddingRight: SCROLL_PADDING }}
          onScroll={(event) => {
            const time = Math.max(
              0,
              Math.floor(event.nativeEvent.contentOffset.x / PIXELS_PER_SECOND),
            );
            setStartTime(time);
          }}
          onScrollBeginDrag={() => {
            setIsMoving(true);
            player.pause();
          }}
        >
          <View
            style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: BLIP_GAP }}
          >
            {Array.from({ length: duration }, (_, i) => (
              <Fragment key={i}>
                <View
                  style={{
                    height: '30%',
                    backgroundColor: TERTIARY_COLOR,
                    borderRadius: 5,
                    width: blipWidth,
                  }}
                />
                <View
                  style={{
                    height: '50%',
                    backgroundColor: TERTIARY_COLOR,
                    borderRadius: 5,
                    width: blipWidth,
                  }}
                />
              </Fragment>
            ))}
          </View>
        </ScrollView>
        <AudioTrimmerRectangle
          width={trimmerBoxWidth}
          start={startTime}
          end={startTime + SNIPPET_LENGTH_IN_SECONDS}
          current={isMoving ? startTime : player.currentTime}
        />
      </View>
    </View>
  );

  function formatTime(time: number): string {
    const minutes = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    const paddedSecs = secs < 10 ? `0${secs}` : secs;
    return `${minutes}:${paddedSecs}`;
  }

  async function playAudioFrom(seconds: number) {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    await player.seekTo(seconds);

    if (!player.playing) {
      player.play();
    }

    timeoutRef.current = setTimeout(async () => {
      await playAudioFrom(seconds);
    }, SNIPPET_LENGTH_IN_SECONDS * 1000);
  }

  function resumePlaying() {
    clearTimeout(timeoutRef.current ?? undefined);

    player.play();

    const secondsSinceStart = player.currentTime - startTime;
    const secondsLeft = SNIPPET_LENGTH_IN_SECONDS - secondsSinceStart;

    timeoutRef.current = setTimeout(async () => {
      await playAudioFrom(startTime);
    }, secondsLeft * 1000);
  }
}
