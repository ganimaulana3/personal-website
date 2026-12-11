"use client";

import React from "react";
import { useTheme } from "../global/theme-provider";
import { ChatScene } from "./scenes/ChatScene";
import { ContactScene } from "./scenes/ContactScene";
import { ProjectsScene } from "./scenes/ProjectsScene";
import { ProjectDetailScene } from "./scenes/ProjectDetailScene";
import { SkillsScene } from "./scenes/SkillsScene";

const SCENES = {
    chat: ChatScene,
    contact: ContactScene,
    projects: ProjectsScene,
    "project-detail": ProjectDetailScene,
    skills: SkillsScene,
} as const;

export type BackgroundFXScene = keyof typeof SCENES;

export default function BackgroundFX({
    scene,
    children,
    className = "",
}: {
    scene: BackgroundFXScene;
    children: React.ReactNode;
    className?: string;
}) {
    const { theme } = useTheme();

    if (theme !== "dark") {
        return <>{children}</>;
    }

    const Scene = SCENES[scene];

    return (
        <>
            <Scene className={className} />
            {children}
        </>
    );
}
