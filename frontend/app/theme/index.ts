import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        primary: {
          50: { value: '#E6F2FF' },
          100: { value: '#BAD9FF' },
          200: { value: '#8DC0FF' },
          300: { value: '#61A7FF' },
          400: { value: '#348EFF' },
          500: { value: '#2B6CB0' },
          600: { value: '#225A94' },
          700: { value: '#1A4878' },
          800: { value: '#11365C' },
          900: { value: '#082440' },
        },
        secondary: {
          50: { value: '#E6FFFA' },
          100: { value: '#B2F5EA' },
          200: { value: '#81E6D9' },
          300: { value: '#4FD1C5' },
          400: { value: '#38B2AC' },
          500: { value: '#319795' },
          600: { value: '#2C7A7B' },
          700: { value: '#285E61' },
          800: { value: '#234E52' },
          900: { value: '#1D4044' },
        },
        success: {
          50: { value: '#F0FFF4' },
          100: { value: '#C6F6D5' },
          200: { value: '#9AE6B4' },
          300: { value: '#68D391' },
          400: { value: '#48BB78' },
          500: { value: '#38A169' },
          600: { value: '#2F855A' },
          700: { value: '#276749' },
          800: { value: '#22543D' },
          900: { value: '#1C4532' },
        },
        warning: {
          50: { value: '#FFFAF0' },
          100: { value: '#FEEBC8' },
          200: { value: '#FBD38D' },
          300: { value: '#F6AD55' },
          400: { value: '#ED8936' },
          500: { value: '#D69E2E' },
          600: { value: '#B7791F' },
          700: { value: '#975A16' },
          800: { value: '#744210' },
          900: { value: '#5F370E' },
        },
        error: {
          50: { value: '#FFF5F5' },
          100: { value: '#FED7D7' },
          200: { value: '#FEB2B2' },
          300: { value: '#FC8181' },
          400: { value: '#F56565' },
          500: { value: '#E53E3E' },
          600: { value: '#C53030' },
          700: { value: '#9B2C2C' },
          800: { value: '#822727' },
          900: { value: '#63171B' },
        },
        background: {
          50: { value: '#FFFFFF' },
          100: { value: '#F7FAFC' },
          200: { value: '#EDF2F7' },
          300: { value: '#E2E8F0' },
          400: { value: '#CBD5E0' },
          500: { value: '#A0AEC0' },
          600: { value: '#718096' },
          700: { value: '#4A5568' },
          800: { value: '#2D3748' },
          900: { value: '#1A202C' },
        },
        text: {
          50: { value: '#F7FAFC' },
          100: { value: '#EDF2F7' },
          200: { value: '#E2E8F0' },
          300: { value: '#CBD5E0' },
          400: { value: '#A0AEC0' },
          500: { value: '#718096' },
          600: { value: '#4A5568' },
          700: { value: '#2D3748' },
          800: { value: '#1A202C' },
          900: { value: '#171923' },
        },
      },
    },
    semanticTokens: {
      colors: {
        'chakra-body-bg': {
          value: { base: '{colors.background.100}' }
        },
        'chakra-body-text': {
          value: { base: '{colors.text.800}' }
        },
      },
    },
  },
  globalCss: {
    body: {
      bg: 'background.100',
      color: 'text.800',
    },
  },
});

export const system = createSystem(defaultConfig, config);
