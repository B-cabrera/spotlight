import React from 'react';
import { View, Text } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { BLACK } from '../globalStyles';
import { StyleSheet } from 'react-native';

type BannerProps = {
  text: string;
  type: 'info' | 'warning' | 'error';
  withIcon?: boolean;
};

export const Banner = ({ text, type, withIcon = true }: BannerProps) => {
  const color = type === 'info' ? '#ADD8E6' : type === 'warning' ? '#FFD700' : '#FF6347';
  return (
    <View style={[styles.container, { borderColor: color }]}>
      {withIcon && (
        <AntDesign
          name={type === 'info' ? 'info-circle' : type === 'warning' ? 'warning' : 'close-circle'}
          size={20}
          color={color}
        />
      )}
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'row',
    borderWidth: 2,
    padding: 8,
    borderRadius: 5,
    alignItems: 'center',
    gap: 20,
    backgroundColor: BLACK,
  },
  text: {
    flex: 1,
    flexWrap: 'wrap',
  },
});
