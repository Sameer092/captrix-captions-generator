import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import colors from '@colors';

function Icon({ name, size = 20, color = colors.txtPrimary, style }) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}

export default Icon;
