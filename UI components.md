UI components.
1. Particle ray
npx shadcn@latest add @react-bits/ParticleRays-JS-CSS
import ParticleRays from './ParticleRays';

<div style={{ width: '100%', height: '600px', position: 'relative' }}>
  <ParticleRays
    color="#ff4d3d"
    particleColor="#ff9270"
    angle={0}
    spread={1}
    particleCount={16500}
    sparkle={1}
    rippleStrength={1}
    intro
    intensity={1}
    length={1}
    originX={0.5}
    rayCount={12}
    particleSize={1}
    speed={1}
    hoverRadius={0.16}
    rippleSpeed={1}
    introDuration={1.6}
    lightMode={false}
/>
</div>

2.focus lens
npx shadcn@latest add @react-bits/FocusLens-JS-CSS
import FocusLens from './FocusLens';

<FocusLens
  src="/photo.jpg"
  alt="The pier at dusk"
  zoom={2.4}
  diameter={140}
  refraction={0.8}
  dispersion={0.42}
  softness={0.18}
  width={384}
  aspectRatio="4 / 3"
  radius={19}
  showBadge
/>
3.heat waves
npx shadcn@latest add @react-bits/Heatwave-JS-CSS
import Heatwave from './Heatwave';

<div style={{ width: '100%', height: '600px', position: 'relative' }}>
  <Heatwave
    colors={["#4a3a9c","#8eb2ea","#6e8c3c","#d6f2ef","#f2d48c"]}
    source="bottom"
    spacing={1}
    spread={1}
    heat={1}
    speed={1}
    mouseInteraction
    clickWave
    tilt={0}
    stretch={1}
    sharpness={1}
    fill={0.3}
    haze={0.25}
    shimmer={0}
    grain={0.25}
    fade={0}
    opacity={1}
    intro
    mouseStrength={1}
/>
</div>
4.holocards
npx shadcn@latest add @react-bits/HoloCard-JS-CSS
import HoloCard from './HoloCard';
import card from './pikachu.webp';

<HoloCard image={card} alt="Pikachu" preset="bursts"
  card="pikachu"
  preset="bursts"
  foilColor="#e2e6ec"
  intensity={0.85}
  scale={1}
  edgeSparkle={0.8}
  frame={4}
  glare={0.5}
  tiltMax={14}
  hoverScale={1.04}
  radius={14}
  width={320}
  idle
  shadow
/>
5.hold buttons
npx shadcn@latest add @react-bits/HoldButton-JS-CSS
import HoldButton from './HoldButton';

<HoldButton
  doneLabel="Deleted"
  backgroundColor="#27272a"
  fillColor="#dc3745"
  textColor="#f5f5f5"
  fillTextColor="#ffffff"
  size="md"
  radius={14}
  fillDirection="right"
  holdTime={2000}
  releaseTime={200}
  pressScale={0.97}
  wave
  waveAmplitude={6}
  glow
  resetAfter={1200}
  onHold={() => console.log('confirmed')}
>
  Hold to delete
</HoldButton>
6.paper crumble
npx shadcn@latest add @react-bits/PaperCrumple-JS-CSS
import PaperCrumple from './PaperCrumple';

<PaperCrumple
  src="/your-image.png"
  alt="A print to crumple"
  width={400}
  height={400}
  sceneHeight={360}
  releaseBehavior="restore"
  crumpleAmount={0.85}
  crumpleDuration={0.55}
  releaseDuration={0.4}
  foldCount={6}
  foldSharpness={0.6}
  wrinkleDepth={0.65}
  creaseStrength={0.18}
  paperColor="#f4f0e8"
  paperTexture={0.24}
  draggable
  returnToOrigin
  imageFit="contain"
  roughness={0.92}
  lightIntensity={1.8}
  lightAngle={-35}
  shadow
  shadowOpacity={0.16}
  dragRotation={10}
  dragRadius={180}
  rotation={-4}
  seed={7}
  detail={64}
  disabled={false}
/>
7.flip cards
npx shadcn@latest add @react-bits/FlipCard-JS-CSS
import FlipCard from './FlipCard';

<FlipCard
  front={<img src="/landscape.jpg" alt="Wooded landscape" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
  back={
    <div style={{ padding: 24 }}>
      <h3>Wooded Landscape</h3>
      <p>17th century · Rijksmuseum</p>
    </div>
  }
  axis="y"
  flipOnClick
  draggable
  dragDistance={0}
  tilt
  tiltMax={12}
  glare
  glareOpacity={0.22}
  hoverScale={1.03}
  perspective={1100}
  stiffness={170}
  damping={20}
  width={300}
  height={400}
  radius={22}
  background="#1c1c1e"
  color="#f5f5f5"
  shadow
  shadowColor="#000000"
  shadowOpacity={0.45}
  onFlipChange={flipped => console.log(flipped)}
/>
8.pulse heart
npx shadcn@latest add @react-bits/PulseHeart-JS-CSSimport PulseHeart from './PulseHeart';

<PulseHeart
  count={1204}
  defaultLiked={false}
  onChange={(liked, count) => console.log(liked, count)}
  showCount
  icon="heart"
  idleOutline
  size={40}
  corner={32}
  likedColor="#ff4d6d"
  idleColor="#a1a1aa"
  pillColor="#1c1c1f"
  textColor="#f5f5f5"
  duration={560}
  dotSize={0.3}
  overshoot={1.7}
  beat={3}
  rollDuration={350}
  disabled={false}
/>
9.drift wall
npx shadcn@latest add @react-bits/DriftWall-JS-CSS
import DriftWall from './DriftWall';

const items = [
  { image: 'https://picsum.photos/id/1015/600/400', title: 'Peaks', href: 'https://example.com/one' },
  { image: 'https://picsum.photos/id/1025/600/400', title: 'Pup', href: 'https://example.com/two' },
  { image: 'https://picsum.photos/id/1039/600/400', title: 'Falls', href: 'https://example.com/three' },
];

<div style={{ height: 600 }}>
  <DriftWall
    items={items}
    columns={5}
    tileWidth={200}
    tileHeight={132}
    gap={18}
    tilt={16}
    turn={-14}
    perspective={1200}
    depth={120}
    speed={42}
    direction="up"
    variance={0.45}
    parallax={0.6}
    lift={64}
    fade={0.6}
    dim={0.55}
    overlayColor="#0b0b0c"
    radius={14}
    roll={0}
    pauseOnHover={false}
    grayscale={false}
/>
</div>
10.halftone reveal
npx shadcn@latest add @react-bits/HalftoneReveal-JS-CSS
import HalftoneReveal from './HalftoneReveal';

<div style={{ width: '100%', height: '600px', position: 'relative' }}>
  <HalftoneReveal
    src="https://images.unsplash.com/photo-1693250707557-a846a014b321?q=80&w=1400&auto=format&fit=crop"
    mode="mono"
    shape="dot"
    cellSize={6}
    angle={45}
    inkColor="#f4f1ea"
    paperColor="#0b0b0c"
    revealRadius={160}
    dotScale={1}
    contrast={1.1}
    brightness={0}
    invert={false}
    roughness={0}
    misregistration={0}
    fit="contain"
    accentColor="#ff4f2a"
    softness={0.6}
    linger={1.2}
    reverse={false}
    wander={false}
    clickBurst
    intro
/>
</div>
11.splash cursor 
npx shadcn@latest add @react-bits/SplashCursor-JS-CSS
	import SplashCursor from './SplashCursor';

<SplashCursor
  rainbow={false}
  size={1}
  force={1}
  swirl={3}
  trail={1}
  clickSplash
  colorSpeed={1}
  intensity={1}
  momentum={1}
  shading={1}
  glow={0}
  quality="high"
  intro
  contained={false}
/>
12.target cursor
npx shadcn@latest add @react-bits/TargetCursor-JS-CSS
import TargetCursor from './TargetCursor';

export default function App() {
  return (
    <div>
      <TargetCursor spinDuration={2} hideDefaultCursor parallaxOn
  spinDuration={2}
  hoverDuration={0.2}
  size={36}
  cornerSize={12}
  thickness={3}
  padding={6}
  dotSize={4}
  cursorColor="#ffffff"
  cursorColorOnTarget="#ffffff"
  blendMode="difference"
  parallaxOn
  matchRadius
  showLabel
  clickEffect
  hideDefaultCursor
/>

      <h1>Hover over the elements below</h1>
      <button className="cursor-target" data-cursor-label="Open">Click me!</button>
      <div className="cursor-target">Hover target</div>
    </div>
  );
}
13.split text
npx shadcn@latest add @react-bits/SplitText-JS-CSS
import SplitText from "./SplitText";

const handleAnimationComplete = () => {
  console.log('All letters have animated!');
};

<SplitText
  text="Hello, you!"
  className="text-2xl font-semibold text-center"
  effect="rise"
  splitType="chars"
  delay={50}
  duration={1.25}
  staggerFrom="start"
  trigger="view"
  hoverEffect="lift"
  loop={false}
  loopDelay={1.5}
  mask={false}
  threshold={0.1}
  rootMargin="-100px"
  textAlign="center"
  onLetterAnimationComplete={handleAnimationComplete}
/>
14. count up 
npx shadcn@latest add @react-bits/CountUp-JS-CSS
import CountUp from './CountUp'

<CountUp
  from={0}
  to={100}
  mode="count"
  easing="easeOut"
  format="standard"
  separator=","
  prefix=""
  suffix=""
  direction="up"
  duration={1}
  delay={0}
  trigger="view"
  replayOnHover
  className="count-up-text"
  style={{"fontSize":"4rem","fontWeight":700}}
/>