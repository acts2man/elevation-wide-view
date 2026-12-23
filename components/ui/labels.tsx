'use client';
import { createContext, useContext } from 'react';

/** Text built into the UI primitives (mostly for screen readers). English by default; ElevationProvider supplies the visitor's language. */
export const defaultLabels = { close: 'Close', sidebar: 'Menu', sidebarDescription: 'Displays the menu.', toggleSidebar: 'Show or hide the menu' };
export const LabelsContext = createContext(defaultLabels);
export const useLabels = () => useContext(LabelsContext);
