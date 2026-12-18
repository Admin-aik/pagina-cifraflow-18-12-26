import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {
  AGE_TRACKS,
  AGE_TRACK_ORDER,
  AgeTrackId,
  JOVENES_ADULTOS_GRID_ROWS,
  MAIN_AGE_TRACK_ORDER,
  NODE_ORDER,
  NodeKind,
} from './data/age-tracks.data';
import {NetworkBackdrop} from './components/network-backdrop';
import {NodePracticeDrawer} from './components/node-practice-drawer';
import {DemosShowcase} from './components/demos-showcase';
import {ColegiosContactoSection} from './components/colegios-contacto';
import {ElearningSection} from './components/elearning-section';
import {DigitalEconomyPath} from './components/digital-economy-path';
import {DigitalEconomyBoard} from './components/digital-economy-board';

export interface TerrorStoryTab {
  code: string;
  shortTitle: string;
  defaultDuration: string;
  videoSrc: string | null;
  posterSrc: string;
  targetTrack: AgeTrackId;
  targetNode: NodeKind;
  destinationBadge: string;
  accentHex: string;
}

const TERROR_STORIES: TerrorStoryTab[] = [
  {
    code: '01',
    shortTitle: '01 · Demo',
    defaultDuration: '00:54',
    videoSrc: '/assets/aistudio/WhatsApp_Video_2026-12-03_at_7.22.30_AM__1__dd3bd1a8.mp4',
    posterSrc: '/assets/aistudio/Gemini_Generated_Image_1ezei41ezei41eze_0c63ab99.jpeg',
    targetTrack: 'jovenes',
    targetNode: 'aprender',
    destinationBadge: 'Jóvenes · Nodo Aprender',
    accentHex: '#7C3AED',
  },
  {
    code: '02',
    shortTitle: '02 · Blindaje',
    defaultDuration: '00:54',
    videoSrc: '/assets/aistudio/WhatsApp_Video_2026-12-03_at_7.22.29_AM__1__f3d53171.mp4',
    posterSrc: '/assets/aistudio/Gemini_Generated_Image_1ezei41ezei41eze_0c63ab99.jpeg',
    targetTrack: 'adultos',
    targetNode: 'superar',
    destinationBadge: 'Adultos · Nodo Superar',
    accentHex: '#F472B6',
  },
  {
    code: '03',
    shortTitle: '03 · Cuento',
    defaultDuration: '00:45',
    videoSrc: null,
    posterSrc: '/assets/aistudio/Gemini_Generated_Image_1ezei41ezei41eze_0c63ab99.jpeg',
    targetTrack: 'jovenes',
    targetNode: 'desbloquear',
    destinationBadge: 'Jóvenes · Nodo Desbloquear',
    accentHex: '#00D4FF',
  },
];

@Component({
  selector: 'app-root',
  imports: [
    MatIconModule,
    NetworkBackdrop,
    NodePracticeDrawer,
    DemosShowcase,
    ColegiosContactoSection,
    ElearningSection,
    DigitalEconomyPath,
    DigitalEconomyBoard,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storyVideo = viewChild<ElementRef<HTMLVideoElement>>('storyVideo');

  readonly mainAgeOrder = MAIN_AGE_TRACK_ORDER;
  readonly ageOrder = AGE_TRACK_ORDER;
  readonly nodeOrder = NODE_ORDER;
  readonly tracksMap = AGE_TRACKS;
  readonly contentGridRows = JOVENES_ADULTOS_GRID_ROWS;
  readonly terrorStories = TERROR_STORIES;

  // Priority default: Jóvenes (Jóvenes y Adultos main route; Niños separated)
  readonly selectedAge = signal<AgeTrackId>('jovenes');
  readonly activeTrack = computed(() => this.tracksMap[this.selectedAge()]);

  readonly activeStoryIndex = signal<number>(0);
  readonly activeStory = computed(() => this.terrorStories[this.activeStoryIndex()]);
  readonly storyPlaying = signal<boolean>(false);
  readonly storyAudioEnabled = signal<boolean>(false);
  readonly currentTimeLabel = signal<string>('00:00');
  readonly totalTimeLabel = signal<string>('00:54');

  readonly drawerOpen = signal<boolean>(false);
  readonly drawerNodeKind = signal<NodeKind>('aprender');
  readonly inlineReadingNode = signal<NodeKind>('aprender');
  readonly inlineQuestionIndex = signal<number>(0);
  readonly mobileNodosView = signal<'texto' | 'reto'>('reto');
  readonly inlineChosenMap = signal<
    Record<string, {id: string; isCorrect: boolean; feedback: string}>
  >({});
  readonly inlineRewardedQuestionIds = signal<string[]>([]);
  readonly activeInlineNode = computed(() => this.activeTrack().nodes[this.inlineReadingNode()]);
  readonly activeInlineQuestion = computed(() => {
    const qs = this.activeInlineNode().readingQuestions;
    const idx = Math.min(this.inlineQuestionIndex(), Math.max(0, qs.length - 1));
    return qs[idx];
  });
  readonly inlineCorrectCount = computed(() => {
    const questions = this.activeInlineNode().readingQuestions;
    const chosen = this.inlineChosenMap();
    return questions.filter((q) => chosen[q.id]?.isCorrect).length;
  });

  readonly bonusAikScore = signal<number>(0);
  readonly liveAikScore = computed(() =>
    Math.min(1000, this.activeTrack().sampleScoreBase + this.bonusAikScore()),
  );
  readonly heroVisualError = signal<boolean>(false);
  readonly nicheImageError = signal<{jovenes: boolean; adultos: boolean}>({
    jovenes: false,
    adultos: false,
  });

  selectStory(index: number): void {
    this.activeStoryIndex.set(index);
    this.storyPlaying.set(false);
    this.currentTimeLabel.set('00:00');
    this.totalTimeLabel.set(this.terrorStories[index].defaultDuration);
    const videoEl = this.storyVideo()?.nativeElement;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }

  toggleStoryPlay(): void {
    const story = this.activeStory();
    if (!story.videoSrc) {
      this.launchActiveStory();
      return;
    }
    const videoEl = this.storyVideo()?.nativeElement;
    if (!videoEl) {
      return;
    }
    if (videoEl.paused) {
      void videoEl.play();
      this.storyPlaying.set(true);
    } else {
      videoEl.pause();
      this.storyPlaying.set(false);
    }
  }

  toggleStoryAudio(): void {
    this.storyAudioEnabled.update((v) => !v);
    const videoEl = this.storyVideo()?.nativeElement;
    if (videoEl) {
      videoEl.muted = !this.storyAudioEnabled();
    }
  }

  resetStoryPreview(): void {
    this.currentTimeLabel.set('00:00');
    const videoEl = this.storyVideo()?.nativeElement;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
    this.storyPlaying.set(false);
  }

  onVideoTimeUpdate(): void {
    const videoEl = this.storyVideo()?.nativeElement;
    if (!videoEl) {
      return;
    }
    this.currentTimeLabel.set(this.formatSeconds(videoEl.currentTime));
  }

  onVideoLoadedMetadata(): void {
    const videoEl = this.storyVideo()?.nativeElement;
    if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      this.totalTimeLabel.set(this.formatSeconds(videoEl.duration));
    }
  }

  onVideoEnded(): void {
    this.storyPlaying.set(false);
  }

  launchActiveStory(): void {
    const story = this.activeStory();
    this.openNodePractice(story.targetNode, story.targetTrack);
  }

  openKidsSeparateRoute(): void {
    this.selectAge('ninos');
    this.scrollToSection('rutas');
  }

  selectAge(age: AgeTrackId): void {
    if (this.selectedAge() === age) {
      return;
    }
    this.selectedAge.set(age);
  }

  selectInlineReadingNode(kind: NodeKind, scrollToGame = false): void {
    this.inlineReadingNode.set(kind);
    this.inlineQuestionIndex.set(0);
    if (scrollToGame) {
      this.scrollToSection('nodos-juego-lectura');
    }
  }

  selectInlineQuestion(index: number): void {
    this.inlineQuestionIndex.set(index);
  }

  nextInlineQuestion(): void {
    const total = this.activeInlineNode().readingQuestions.length;
    this.inlineQuestionIndex.update((i) => (i + 1) % total);
  }

  chooseInlineReadingOption(
    questionId: string,
    reward: number,
    option: {id: string; isCorrect: boolean; feedback: string},
  ): void {
    this.inlineChosenMap.update((map) => ({...map, [questionId]: option}));
    if (option.isCorrect && !this.inlineRewardedQuestionIds().includes(questionId)) {
      this.inlineRewardedQuestionIds.update((list) => [...list, questionId]);
      this.onAikEarned(reward);
    }
  }

  resetInlineReading(): void {
    const ids = this.activeInlineNode().readingQuestions.map((q) => q.id);
    this.inlineQuestionIndex.set(0);
    this.inlineChosenMap.update((map) => {
      const next = {...map};
      for (const id of ids) {
        delete next[id];
      }
      return next;
    });
  }

  openNodePractice(kind: NodeKind, age?: AgeTrackId): void {
    if (age && this.selectedAge() !== age) {
      this.selectedAge.set(age);
    }
    this.inlineReadingNode.set(kind);
    this.drawerNodeKind.set(kind);
    this.drawerOpen.set(true);
  }

  onDemoLaunch(payload: {track: AgeTrackId; node: NodeKind}): void {
    this.openNodePractice(payload.node, payload.track);
  }

  onDrawerNodeChange(kind: NodeKind): void {
    this.drawerNodeKind.set(kind);
  }

  onDrawerClosed(): void {
    this.drawerOpen.set(false);
  }

  onAikEarned(delta: number): void {
    this.bonusAikScore.update((current) => Math.max(0, Math.min(250, current + delta)));
  }

  onNicheImageError(niche: 'jovenes' | 'adultos'): void {
    this.nicheImageError.update((state) => ({...state, [niche]: true}));
  }

  activateNicheRoute(niche: 'jovenes' | 'adultos'): void {
    this.selectAge(niche);
    this.scrollToSection('ruta-digital');
  }

  scrollToSection(sectionId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }

  private formatSeconds(sec: number): string {
    const whole = Math.max(0, Math.floor(sec));
    const mins = Math.floor(whole / 60);
    const rem = whole % 60;
    const mm = mins < 10 ? `0${mins}` : `${mins}`;
    const ss = rem < 10 ? `0${rem}` : `${rem}`;
    return `${mm}:${ss}`;
  }
}
