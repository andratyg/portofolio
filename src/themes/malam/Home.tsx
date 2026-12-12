"use client";

import React from 'react';
import { DeskItem } from '@/components/site/desk';
import { MejaHome } from '@/themes/meja/Home';
import type { ThemeHomeProps } from '@/themes/home-page';
import { Lamp } from './lamp';

/**
 * "Meja Nara malam": the same desk after dark. The night colours come from the
 * tokens under [data-tema='malam'] in globals.css; this adds the desk lamp and
 * an evening greeting.
 */
export default function MalamHome(props: ThemeHomeProps) {
  return (
    <MejaHome
      {...props}
      hero={{
        greeting: ['malam, saya', "evening, I'm"],
        deskExtra: (desk) => (
          <DeskItem bounds={desk} rot={3} delay={0.7} depth={0.6} side={1} className="pointer-events-auto absolute right-[24%] top-[1%]">
            <Lamp flip />
          </DeskItem>
        ),
        trayExtra: (
          <DeskItem rot={3} delay={1.7} className="shrink-0 snap-center">
            <Lamp cone={false} />
          </DeskItem>
        ),
      }}
    />
  );
}
