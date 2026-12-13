import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  COURSE_TEXT_BLOCKS,
  LinuxCommandItem,
  TOP_35_COMMANDS,
} from '../data/linuxCourseData';

type TerminalTab = 'terminal' | 'glossary' | 'network';

interface Hitbox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cursor?: 'pointer' | 'text';
  onClick: () => void;
}

interface TerminalLogLine {
  text: string;
  color: string;
  bold?: boolean;
}

const CATEGORIES: Array<'Todos' | LinuxCommandItem['category']> = [
  'Todos',
  'Navegación',
  'Archivos',
  'Texto y Flujos',
  'Sistema y Procesos',
  'Permisos',
  'Redes y SSH',
];

const INITIAL_LOGS: TerminalLogLine[] = [
  { text: 'Bienvenido a la terminal empotrada del Curso GNU/Linux.', color: '#94A3B8' },
  { text: 'Escribe ./cursoLFP.sh y presiona Enter (o haz clic en "Ejecutar ./cursoLFP.sh").', color: '#E2E8F0' },
  { text: 'Comandos rápidos disponibles: ./cursoLFP.sh, ls, whoami, uname -a, ip a, clear, help', color: '#64748B' },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // Handle overly long single word gracefully
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function drawTuxPenguin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Subtle glow behind Tux
  const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
  glow.addColorStop(0, 'rgba(34, 197, 94, 0.22)');
  glow.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  // Body (outer black silhouette)
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 8, 28, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flippers / wings
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.ellipse(-28, 8, 8, 19, 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(28, 8, 8, 19, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, -20, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White belly
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.ellipse(0, 13, 19, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (white sclera)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-7, -23, 5.2, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(7, -23, 5.2, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pupils
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(-5.8, -22.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5.8, -22.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Eye specular catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-6.6, -24, 0.9, 0, Math.PI * 2);
  ctx.arc(5, -24, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Golden orange beak
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-9, -15);
  ctx.quadraticCurveTo(0, -19, 9, -15);
  ctx.quadraticCurveTo(0, -7, -9, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Feet
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.ellipse(-13, 40, 10, 5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(13, 40, 10, 5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Small Linux Mint green scarf/badge accent
  ctx.fillStyle = '#22C55E';
  drawRoundedRect(ctx, -11, -3, 22, 5, 2.5);
  ctx.fill();

  ctx.restore();
}

export const LinuxCanvasPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hitboxesRef = useRef<Hitbox[]>([]);

  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [fontsReady, setFontsReady] = useState<boolean>(false);
  const [cursorVisible, setCursorVisible] = useState<boolean>(true);
  const [hoveredHitboxId, setHoveredHitboxId] = useState<string | null>(null);
  const [cursorStyle, setCursorStyle] = useState<'default' | 'pointer' | 'text'>('default');

  // Terminal interactive state
  const [activeTab, setActiveTab] = useState<TerminalTab>('terminal');
  const [commandInput, setCommandInput] = useState<string>('');
  const [logs, setLogs] = useState<TerminalLogLine[]>(INITIAL_LOGS);
  const [courseRunning, setCourseRunning] = useState<boolean>(false);
  const [currentCmdIndex, setCurrentCmdIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, boolean>>({});

  // Glossary state
  const [glossaryCategory, setGlossaryCategory] = useState<'Todos' | LinuxCommandItem['category']>('Todos');
  const [glossaryPage, setGlossaryPage] = useState<number>(0);
  const [selectedGlossaryCmd, setSelectedGlossaryCmd] = useState<LinuxCommandItem>(TOP_35_COMMANDS[0]);
  const [aliasCopied, setAliasCopied] = useState<boolean>(false);

  const handleCopyAlias = useCallback(() => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('dmm777.mp').then(() => {
        setAliasCopied(true);
        window.setTimeout(() => setAliasCopied(false), 2000);
      });
    }
  }, []);

  const startCourseScript = useCallback(() => {
    setActiveTab('terminal');
    setCourseRunning(true);
    setCommandInput('');
    setLogs([
      { text: '┌──(ariel㉿linux-mint)-[~/curso]', color: '#38BDF8' },
      { text: '└─$ ./cursoLFP.sh', color: '#4ADE80', bold: true },
      { text: '▶ Iniciando cursoLFP.sh — Glosario Interactivo de los 35 Comandos GNU/Linux (Verdadero / Falso)...', color: '#FACC15' },
    ]);
  }, []);

  const executeTerminalCommand = useCallback(
    (raw: string) => {
      const cmd = raw.trim();
      const promptLines: TerminalLogLine[] = [
        { text: '┌──(ariel㉿linux-mint)-[~/curso]', color: '#38BDF8' },
        { text: `└─$ ${cmd}`, color: '#F8FAFC', bold: true },
      ];

      if (!cmd) {
        setLogs((prev) => [...prev.slice(-8), ...promptLines]);
        return;
      }

      const lower = cmd.toLowerCase();

      if (lower === './cursolfp.sh' || lower === 'bash cursolfp.sh' || lower === 'sh cursolfp.sh') {
        startCourseScript();
        return;
      }

      if (lower === 'clear') {
        setLogs([]);
        setCourseRunning(false);
        return;
      }

      if (lower === 'glosario') {
        setActiveTab('glossary');
        return;
      }

      if (lower === 'redes' || lower === 'ssh') {
        setActiveTab('network');
        return;
      }

      if (courseRunning && (lower === 'v' || lower === 'verdadero' || lower === 'true' || lower === '1')) {
        const current = TOP_35_COMMANDS[currentCmdIndex];
        setUserAnswers((prev) => ({ ...prev, [current.id]: true }));
        return;
      }

      if (courseRunning && (lower === 'f' || lower === 'falso' || lower === 'false' || lower === '2')) {
        const current = TOP_35_COMMANDS[currentCmdIndex];
        setUserAnswers((prev) => ({ ...prev, [current.id]: false }));
        return;
      }

      if (courseRunning && (lower === 'next' || lower === 'siguiente' || lower === 'n')) {
        setCurrentCmdIndex((i) => Math.min(TOP_35_COMMANDS.length - 1, i + 1));
        return;
      }

      if (courseRunning && (lower === 'prev' || lower === 'anterior' || lower === 'p')) {
        setCurrentCmdIndex((i) => Math.max(0, i - 1));
        return;
      }

      let output: TerminalLogLine[] = [];
      if (lower === 'ls' || lower === 'ls -la' || lower === 'ls -lah') {
        output = [
          { text: '-rwxr-xr-x 1 ariel ariel  18K dic 13 09:45 cursoLFP.sh', color: '#4ADE80' },
          { text: '-rw-r--r-- 1 ariel ariel 2.4M dic 13 09:45 guia-comandos-distribuciones.pdf', color: '#E2E8F0' },
          { text: 'drwxr-xr-x 2 ariel ariel 4.0K dic 13 09:45 redes-hibridas-ssh/', color: '#38BDF8' },
        ];
      } else if (lower === 'pwd') {
        output = [{ text: '/home/ariel/curso', color: '#E2E8F0' }];
      } else if (lower === 'whoami') {
        output = [{ text: 'ariel', color: '#E2E8F0' }];
      } else if (lower === 'uname -a') {
        output = [
          {
            text: 'Linux mint-vm 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux',
            color: '#E2E8F0',
          },
        ];
      } else if (lower === 'ip a' || lower === 'ip addr') {
        output = [
          { text: '2: enp1s0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP', color: '#38BDF8' },
          { text: '    inet 192.168.122.42/24 brd 192.168.122.255 scope global dynamic enp1s0', color: '#4ADE80' },
        ];
      } else if (lower === 'ss -tulnp') {
        output = [
          { text: 'Netid  State   Local Address:Port   Peer Address:Port  Process', color: '#94A3B8' },
          { text: 'tcp    LISTEN  0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=814,fd=3))', color: '#4ADE80' },
        ];
      } else if (lower === 'help' || lower === 'ayuda') {
        output = [
          { text: 'Ejecuta ./cursoLFP.sh para abrir el curso interactivo de 35 comandos (Verdadero/Falso).', color: '#FACC15' },
          { text: 'Otros comandos: ls, pwd, whoami, uname -a, ip a, ss -tulnp, glosario, redes, clear', color: '#94A3B8' },
        ];
      } else {
        output = [
          {
            text: `bash: ${cmd}: comando no reconocido en la muestra. Prueba "./cursoLFP.sh" o "help".`,
            color: '#F87171',
          },
        ];
      }

      setLogs((prev) => [...prev.slice(-6), ...promptLines, ...output]);
    },
    [courseRunning, currentCmdIndex, startCourseScript]
  );

  // Wait for custom fonts
  useEffect(() => {
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => setFontsReady(true));
    } else {
      setFontsReady(true);
    }
  }, []);

  // Resize listener
  useEffect(() => {
    const onResize = () => {
      setViewportWidth(window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Gentle 2Hz cursor blink
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCursorVisible((v) => !v);
    }, 530);
    return () => window.clearInterval(timer);
  }, []);

  const handleDownloadPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'curso-gnu-linux-ariel-deplante.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  // Main Canvas draw routine
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = Math.max(320, viewportWidth);
    const isMobile = width < 640;
    const isTablet = width >= 640 && width < 1024;
    const hitboxes: Hitbox[] = [];

    // 1. Measure text layout first so we know exact canvas height
    const contentMaxWidth = Math.min(1180, width - (isMobile ? 28 : 80));
    const textStartX = Math.max(isMobile ? 14 : 40, (width - contentMaxWidth) / 2);

    interface PreparedLine {
      text: string;
      x: number;
      y: number;
      font: string;
      fontSize: number;
      lineHeight: number;
      highlightPadX: number;
      highlightPadY: number;
      isCommand?: boolean;
    }

    const preparedLines: PreparedLine[] = [];
    let cursorY = isMobile ? 26 : 42;

    for (const block of COURSE_TEXT_BLOCKS) {
      let fontSize = isMobile ? 15 : 18;
      let fontWeight = '600';
      let fontFamily = '"Plus Jakarta Sans", system-ui, sans-serif';
      let lineHeight = isMobile ? 25 : 30;
      let padX = 8;
      let padY = 4;
      let blockMaxW = contentMaxWidth;

      if (block.variant === 'title') {
        fontSize = isMobile ? 19 : isTablet ? 24 : 28;
        fontWeight = '800';
        lineHeight = isMobile ? 30 : isTablet ? 36 : 42;
        padX = 10;
        padY = 5;
      } else if (block.variant === 'subtitle') {
        fontSize = isMobile ? 16 : 20;
        fontWeight = '700';
        lineHeight = isMobile ? 27 : 33;
        padX = 9;
        padY = 4;
      } else if (block.variant === 'command') {
        fontSize = isMobile ? 18 : 22;
        fontWeight = '700';
        fontFamily = '"JetBrains Mono", monospace';
        lineHeight = isMobile ? 30 : 36;
        padX = 14;
        padY = 6;
      } else if (block.variant === 'closing') {
        fontSize = isMobile ? 16 : 19;
        fontWeight = '700';
        lineHeight = isMobile ? 28 : 32;
      }

      const font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.font = font;
      const lines = wrapTextLines(ctx, block.text, blockMaxW - padX * 2);

      for (const line of lines) {
        preparedLines.push({
          text: line,
          x: textStartX,
          y: cursorY,
          font,
          fontSize,
          lineHeight,
          highlightPadX: padX,
          highlightPadY: padY,
          isCommand: block.variant === 'command',
        });
        cursorY += lineHeight + 4;
      }

      cursorY += block.variant === 'title' ? 14 : block.variant === 'subtitle' ? 14 : 10;
    }

    // Terminal dimensions: spans the full width of the page right below the text
    const termMarginX = isMobile ? 6 : 14;
    const termX = termMarginX;
    const termW = width - termMarginX * 2;
    const termY = cursorY + 8;
    const termHeight = isMobile ? 760 : 680;
    const totalHeight = termY + termHeight + (isMobile ? 12 : 18);

    // Resize canvas cleanly for HiDPI
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${totalHeight}px`;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(totalHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 2. Background: Windows Blue (#0078D7)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, totalHeight);
    bgGrad.addColorStop(0, '#0078D7');
    bgGrad.addColorStop(0.55, '#006CBE');
    bgGrad.addColorStop(1, '#005A9E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, totalHeight);

    // Subtle Windows-style ambient light accent top-left
    const ambient = ctx.createRadialGradient(width * 0.15, 120, 20, width * 0.15, 120, width * 0.75);
    ambient.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
    ambient.addColorStop(1, 'rgba(0, 120, 215, 0)');
    ctx.fillStyle = ambient;
    ctx.fillRect(0, 0, width, totalHeight);

    // 3. Draw yellow-highlighted black text
    ctx.textBaseline = 'top';
    for (const line of preparedLines) {
      ctx.font = line.font;
      const metrics = ctx.measureText(line.text);
      const boxW = Math.min(contentMaxWidth, metrics.width + line.highlightPadX * 2);
      const boxH = line.fontSize + line.highlightPadY * 2;
      const boxY = line.y;

      // Yellow highlighter strip
      ctx.fillStyle = '#FFE600';
      drawRoundedRect(ctx, line.x, boxY, boxW, boxH, 3);
      ctx.fill();

      if (line.isCommand) {
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 2;
        ctx.stroke();

        hitboxes.push({
          id: 'cmd-callout',
          x: line.x,
          y: boxY,
          w: boxW,
          h: boxH,
          cursor: 'pointer',
          onClick: startCourseScript,
        });
      }

      // Black text
      ctx.fillStyle = '#09090B';
      ctx.fillText(line.text, line.x + line.highlightPadX, boxY + line.highlightPadY + 1);
    }

    // 4. Draw Full-Width Modern Linux Terminal below the text
    ctx.save();
    // Outer drop shadow
    ctx.shadowColor = 'rgba(2, 6, 23, 0.55)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#0B0F17';
    drawRoundedRect(ctx, termX, termY, termW, termHeight, 14);
    ctx.fill();
    ctx.restore();

    // Terminal outer crisp metallic border
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, termX, termY, termW, termHeight, 14);
    ctx.stroke();

    // Terminal header bar (48px)
    const headerH = isMobile ? 54 : 50;
    ctx.save();
    drawRoundedRect(ctx, termX, termY, termW, termHeight, 14);
    ctx.clip();

    ctx.fillStyle = '#141B26';
    ctx.fillRect(termX, termY, termW, headerH);

    // Header bottom hairline
    ctx.fillStyle = '#243044';
    ctx.fillRect(termX, termY + headerH - 1, termW, 1);

    // Window control dots (Red, Amber, Mint Green)
    const dotY = termY + headerH / 2;
    const dotStartX = termX + 20;
    const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
    dots.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(dotStartX + idx * 20, dotY, 6.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Header tabs
    const tabItems: Array<{ id: TerminalTab; label: string }> = [
      { id: 'terminal', label: isMobile ? 'cursoLFP.sh' : 'bash · ./cursoLFP.sh' },
      { id: 'glossary', label: isMobile ? 'Glosario (35)' : 'Glosario (35 Comandos)' },
      { id: 'network', label: isMobile ? 'Redes & SSH' : 'Redes Híbridas y SSH' },
    ];

    let tabX = isMobile ? termX + 76 : termX + 90;
    ctx.font = `600 ${isMobile ? 11.5 : 13}px "Plus Jakarta Sans", sans-serif`;
    for (const tab of tabItems) {
      const tw = ctx.measureText(tab.label).width + (isMobile ? 16 : 26);
      const th = 32;
      const ty = termY + (headerH - th) / 2;
      const isActive = activeTab === tab.id;
      const isHover = hoveredHitboxId === `tab-${tab.id}`;

      ctx.fillStyle = isActive ? '#0B0F17' : isHover ? '#1E293B' : 'transparent';
      drawRoundedRect(ctx, tabX, ty, tw, th, 8);
      ctx.fill();
      if (isActive) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = isActive ? '#F8FAFC' : '#94A3B8';
      ctx.textBaseline = 'middle';
      ctx.fillText(tab.label, tabX + (isMobile ? 8 : 13), ty + th / 2);

      hitboxes.push({
        id: `tab-${tab.id}`,
        x: tabX,
        y: ty,
        w: tw,
        h: th,
        cursor: 'pointer',
        onClick: () => setActiveTab(tab.id),
      });

      tabX += tw + 6;
    }

    // Header right actions (visible on tablet/desktop)
    if (!isMobile) {
      const saveLabel = 'Guardar PNG';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      const saveW = ctx.measureText(saveLabel).width + 22;
      const saveX = termX + termW - saveW - 14;
      const btnY = termY + (headerH - 30) / 2;

      ctx.fillStyle = hoveredHitboxId === 'btn-save-png' ? '#334155' : '#1E293B';
      drawRoundedRect(ctx, saveX, btnY, saveW, 30, 7);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.textBaseline = 'middle';
      ctx.fillText(saveLabel, saveX + 11, btnY + 15);

      hitboxes.push({
        id: 'btn-save-png',
        x: saveX,
        y: btnY,
        w: saveW,
        h: 30,
        cursor: 'pointer',
        onClick: handleDownloadPng,
      });

      const runLabel = '▶ Ejecutar ./cursoLFP.sh';
      const runW = ctx.measureText(runLabel).width + 24;
      const runX = saveX - runW - 8;
      ctx.fillStyle = hoveredHitboxId === 'btn-run-script' ? '#16A34A' : '#22C55E';
      drawRoundedRect(ctx, runX, btnY, runW, 30, 7);
      ctx.fill();
      ctx.fillStyle = '#052E16';
      ctx.fillText(runLabel, runX + 12, btnY + 15);

      hitboxes.push({
        id: 'btn-run-script',
        x: runX,
        y: btnY,
        w: runW,
        h: 30,
        cursor: 'pointer',
        onClick: startCourseScript,
      });
    }

    // Subtle terminal interior dot-matrix texture
    const bodyY = termY + headerH;
    const footerH = 34;
    const bodyH = termHeight - headerH - footerH;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.04)';
    for (let gx = termX + 20; gx < termX + termW - 16; gx += 28) {
      for (let gy = bodyY + 20; gy < bodyY + bodyH - 12; gy += 28) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    const pad = isMobile ? 14 : 26;
    const innerX = termX + pad;
    const innerW = termW - pad * 2;
    let ty = bodyY + (isMobile ? 16 : 22);

    ctx.textBaseline = 'top';

    if (activeTab === 'terminal') {
      // Neofetch header with vector Tux drawing
      const showTuxSideBySide = !isMobile;
      if (showTuxSideBySide) {
        drawTuxPenguin(ctx, innerX + 46, ty + 48, 0.92);
      }

      const infoX = showTuxSideBySide ? innerX + 114 : innerX;
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#4ADE80';
      ctx.fillText('ariel', infoX, ty);
      const arielW = ctx.measureText('ariel').width;
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('@', infoX + arielW, ty);
      const atW = ctx.measureText('@').width;
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('linux-mint', infoX + arielW + atW, ty);

      ctx.fillStyle = '#334155';
      ctx.fillRect(infoX, ty + 20, Math.min(340, innerW - (showTuxSideBySide ? 120 : 0)), 1);

      const sysLines = [
        ['Sistema:', 'Debian / Linux Mint (VM en GNOME Boxes)'],
        ['Curso:', 'GNU/Linux Básico, Intermedio, Experto y Redes'],
        ['Entrega:', '3 Scripts Bash + AppImage + PDF + VMs Online'],
        ['Muestra:', './cursoLFP.sh (35 comandos · Verdadero o Falso)'],
      ];

      ctx.font = `${isMobile ? 11.5 : 13}px "JetBrains Mono", monospace`;
      sysLines.forEach(([k, v], i) => {
        const lineY = ty + 28 + i * 20;
        ctx.fillStyle = '#FACC15';
        ctx.fillText(k, infoX, lineY);
        const kw = ctx.measureText(k + ' ').width;
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(v, infoX + kw, lineY);
      });

      ty += showTuxSideBySide ? 118 : 118;

      // Subtle divider
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(innerX, ty, innerW, 1);
      ty += 14;

      if (!courseRunning) {
        // Show terminal logs + active interactive prompt
        ctx.font = `${isMobile ? 12 : 13.5}px "JetBrains Mono", monospace`;
        for (const line of logs.slice(-7)) {
          const wrapped = wrapTextLines(ctx, line.text, innerW);
          for (const wl of wrapped) {
            ctx.font = `${line.bold ? '700' : '400'} ${isMobile ? 12 : 13.5}px "JetBrains Mono", monospace`;
            ctx.fillStyle = line.color;
            ctx.fillText(wl, innerX, ty);
            ty += 21;
          }
        }

        ty += 12;

        // Interactive Powerline prompt
        ctx.font = `700 ${isMobile ? 12.5 : 14}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#38BDF8';
        ctx.fillText('┌──(ariel㉿linux-mint)-[~/curso]', innerX, ty);
        ty += 22;

        const promptPrefix = '└─$ ';
        ctx.fillStyle = '#4ADE80';
        ctx.fillText(promptPrefix, innerX, ty);
        const prefixW = ctx.measureText(promptPrefix).width;

        const typed = commandInput;
        ctx.fillStyle = typed === './cursoLFP.sh' ? '#FACC15' : '#F8FAFC';
        ctx.fillText(typed, innerX + prefixW, ty);
        const typedW = ctx.measureText(typed).width;

        // Ghost placeholder when empty
        if (!typed) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.fillText('./cursoLFP.sh', innerX + prefixW + 10, ty);
        }

        // Blinking block cursor
        if (cursorVisible) {
          ctx.fillStyle = '#4ADE80';
          ctx.fillRect(innerX + prefixW + typedW + 2, ty + 1, 9, 16);
        }

        // Prompt click area to focus keyboard
        hitboxes.push({
          id: 'terminal-focus-area',
          x: termX,
          y: bodyY,
          w: termW,
          h: bodyH - 80,
          cursor: 'text',
          onClick: () => inputRef.current?.focus(),
        });

        ty += 44;

        // Prominent clickable button to run ./cursoLFP.sh directly
        const actionLabel = '▶ Ejecutar ./cursoLFP.sh ahora';
        ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
        const btnW = Math.min(innerW, ctx.measureText(actionLabel).width + 36);
        const btnH = 42;

        ctx.fillStyle = hoveredHitboxId === 'inline-run-script' ? '#16A34A' : '#22C55E';
        drawRoundedRect(ctx, innerX, ty, btnW, btnH, 8);
        ctx.fill();
        ctx.fillStyle = '#052E16';
        ctx.textBaseline = 'middle';
        ctx.fillText(actionLabel, innerX + 18, ty + btnH / 2);

        hitboxes.push({
          id: 'inline-run-script',
          x: innerX,
          y: ty,
          w: btnW,
          h: btnH,
          cursor: 'pointer',
          onClick: startCourseScript,
        });

        const clearLabel = 'Ver Glosario (35)';
        const clearW = ctx.measureText(clearLabel).width + 28;
        if (innerX + btnW + 12 + clearW < termX + termW - 14) {
          ctx.fillStyle = hoveredHitboxId === 'inline-glossary' ? '#334155' : '#1E293B';
          drawRoundedRect(ctx, innerX + btnW + 12, ty, clearW, btnH, 8);
          ctx.fill();
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#E2E8F0';
          ctx.fillText(clearLabel, innerX + btnW + 26, ty + btnH / 2);

          hitboxes.push({
            id: 'inline-glossary',
            x: innerX + btnW + 12,
            y: ty,
            w: clearW,
            h: btnH,
            cursor: 'pointer',
            onClick: () => setActiveTab('glossary'),
          });
        }
      } else {
        // cursoLFP.sh RUNNING VIEW (35 commands + Verdadero/Falso + Explanation regardless of answer)
        const item = TOP_35_COMMANDS[currentCmdIndex];
        const answered = userAnswers[item.id];
        const hasAnswered = answered !== undefined;
        const totalAnswered = Object.keys(userAnswers).length;
        const totalCorrect = Object.entries(userAnswers).filter(([id, ans]) => {
          const found = TOP_35_COMMANDS.find((c) => c.id === Number(id));
          return found ? found.tfAnswer === ans : false;
        }).length;

        // Top script banner inside terminal
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillStyle = '#4ADE80';
        ctx.fillText(
          `./cursoLFP.sh  ·  Comando ${item.id} de ${TOP_35_COMMANDS.length}  ·  Categoría: ${item.category}`,
          innerX,
          ty
        );

        if (!isMobile) {
          const scoreText = `Progreso: ${totalAnswered}/35 · Aciertos: ${totalCorrect}`;
          const sw = ctx.measureText(scoreText).width;
          ctx.fillStyle = '#94A3B8';
          ctx.fillText(scoreText, innerX + innerW - sw, ty);
        }
        ty += 26;

        // Command Card box inside terminal
        const cardH = isMobile ? 430 : 395;
        ctx.fillStyle = '#111827';
        drawRoundedRect(ctx, innerX, ty, innerW, cardH, 10);
        ctx.fill();
        ctx.strokeStyle = '#273549';
        ctx.lineWidth = 1;
        ctx.stroke();

        let cy = ty + 18;
        const cx = innerX + (isMobile ? 14 : 22);
        const cw = innerW - (isMobile ? 28 : 44);

        // Command title & syntax
        ctx.font = `800 ${isMobile ? 20 : 24}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#FFE600';
        ctx.fillText(`$ ${item.command}`, cx, cy);

        const cmdTitleW = ctx.measureText(`$ ${item.command}   `).width;
        if (!isMobile) {
          ctx.font = '500 13.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#38BDF8';
          ctx.fillText(`Sintaxis: ${item.syntax}`, cx + cmdTitleW, cy + 6);
        } else {
          cy += 28;
          ctx.font = '500 12px "JetBrains Mono", monospace';
          ctx.fillStyle = '#38BDF8';
          ctx.fillText(`Sintaxis: ${item.syntax}`, cx, cy);
        }
        cy += 34;

        // Summary & Operators
        ctx.font = `${isMobile ? 13 : 14.5}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#E2E8F0';
        for (const sl of wrapTextLines(ctx, item.summary, cw)) {
          ctx.fillText(sl, cx, cy);
          cy += 21;
        }
        cy += 4;
        ctx.font = `500 ${isMobile ? 12 : 13}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#94A3B8';
        for (const ol of wrapTextLines(ctx, `Operadores: ${item.operators}`, cw)) {
          ctx.fillText(ol, cx, cy);
          cy += 19;
        }

        cy += 12;
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(cx, cy, cw, 1);
        cy += 14;

        // Verdadero o Falso Question
        ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#FACC15';
        ctx.fillText('PREGUNTA VERDADERO O FALSO:', cx, cy);
        cy += 22;

        ctx.font = `600 ${isMobile ? 14 : 16}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#FFFFFF';
        for (const ql of wrapTextLines(ctx, item.tfQuestion, cw)) {
          ctx.fillText(ql, cx, cy);
          cy += 23;
        }
        cy += 14;

        // V / F Buttons
        const vfBtnW = isMobile ? (cw - 10) / 2 : 170;
        const vfBtnH = 40;
        const trueSelected = hasAnswered && answered === true;
        const falseSelected = hasAnswered && answered === false;

        // Button Verdadero
        ctx.fillStyle = trueSelected
          ? item.tfAnswer
            ? '#16A34A'
            : '#DC2626'
          : hoveredHitboxId === 'btn-tf-true'
            ? '#1E293B'
            : '#0F172A';
        drawRoundedRect(ctx, cx, cy, vfBtnW, vfBtnH, 8);
        ctx.fill();
        ctx.strokeStyle = trueSelected ? '#FFFFFF' : '#38BDF8';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#F8FAFC';
        ctx.textBaseline = 'middle';
        ctx.fillText('[V] Verdadero', cx + 16, cy + vfBtnH / 2);

        hitboxes.push({
          id: 'btn-tf-true',
          x: cx,
          y: cy,
          w: vfBtnW,
          h: vfBtnH,
          cursor: 'pointer',
          onClick: () => setUserAnswers((prev) => ({ ...prev, [item.id]: true })),
        });

        // Button Falso
        const falseX = cx + vfBtnW + 12;
        ctx.fillStyle = falseSelected
          ? !item.tfAnswer
            ? '#16A34A'
            : '#DC2626'
          : hoveredHitboxId === 'btn-tf-false'
            ? '#1E293B'
            : '#0F172A';
        drawRoundedRect(ctx, falseX, cy, vfBtnW, vfBtnH, 8);
        ctx.fill();
        ctx.strokeStyle = falseSelected ? '#FFFFFF' : '#F87171';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText('[F] Falso', falseX + 16, cy + vfBtnH / 2);

        hitboxes.push({
          id: 'btn-tf-false',
          x: falseX,
          y: cy,
          w: vfBtnW,
          h: vfBtnH,
          cursor: 'pointer',
          onClick: () => setUserAnswers((prev) => ({ ...prev, [item.id]: false })),
        });

        ctx.textBaseline = 'top';
        cy += vfBtnH + 14;

        // Explanation Box (shown immediately upon any answer!)
        if (hasAnswered) {
          const isCorrect = answered === item.tfAnswer;
          const statusTitle = isCorrect
            ? `✓ Correcto (${item.tfAnswer ? 'Verdadero' : 'Falso'}) — Explicación:`
            : `✕ Respuesta incorrecta (Era ${item.tfAnswer ? 'Verdadero' : 'Falso'}) — Explicación:`;

          ctx.fillStyle = isCorrect ? 'rgba(22, 163, 74, 0.16)' : 'rgba(245, 158, 11, 0.15)';
          const expLines = wrapTextLines(ctx, item.tfExplanation, cw - 24);
          const expBoxH = 34 + expLines.length * 19 + 10;
          drawRoundedRect(ctx, cx, cy, cw, Math.min(expBoxH, ty + cardH - cy - 10), 8);
          ctx.fill();
          ctx.strokeStyle = isCorrect ? '#22C55E' : '#F59E0B';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = isCorrect ? '#4ADE80' : '#FACC15';
          ctx.fillText(statusTitle, cx + 12, cy + 10);

          ctx.font = `400 ${isMobile ? 12 : 13}px "Plus Jakarta Sans", sans-serif`;
          ctx.fillStyle = '#E2E8F0';
          expLines.slice(0, 4).forEach((el, idx) => {
            ctx.fillText(el, cx + 12, cy + 31 + idx * 19);
          });
        } else {
          ctx.font = '400 12.5px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = '#94A3B8';
          ctx.fillText(
            'Selecciona Verdadero o Falso (o escribe V / F). Sin importar tu respuesta verás la explicación del comando y sus operadores.',
            cx,
            cy + 4
          );
        }

        // Bottom Navigation Controls inside terminal
        const navY = ty + cardH + 14;
        const navH = 36;
        ctx.textBaseline = 'middle';
        ctx.font = '600 12.5px "Plus Jakarta Sans", sans-serif';

        // Prev button
        const prevW = 110;
        ctx.fillStyle = currentCmdIndex > 0 ? '#1E293B' : '#0F172A';
        drawRoundedRect(ctx, innerX, navY, prevW, navH, 7);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = currentCmdIndex > 0 ? '#F8FAFC' : '#475569';
        ctx.fillText('← Anterior', innerX + 16, navY + navH / 2);

        if (currentCmdIndex > 0) {
          hitboxes.push({
            id: 'btn-cmd-prev',
            x: innerX,
            y: navY,
            w: prevW,
            h: navH,
            cursor: 'pointer',
            onClick: () => setCurrentCmdIndex((i) => Math.max(0, i - 1)),
          });
        }

        // Next button
        const nextX = innerX + prevW + 10;
        const nextW = 128;
        const hasNext = currentCmdIndex < TOP_35_COMMANDS.length - 1;
        ctx.fillStyle = hasNext ? '#22C55E' : '#1E293B';
        drawRoundedRect(ctx, nextX, navY, nextW, navH, 7);
        ctx.fill();
        ctx.fillStyle = hasNext ? '#052E16' : '#64748B';
        ctx.fillText('Siguiente →', nextX + 18, navY + navH / 2);

        if (hasNext) {
          hitboxes.push({
            id: 'btn-cmd-next',
            x: nextX,
            y: navY,
            w: nextW,
            h: navH,
            cursor: 'pointer',
            onClick: () => setCurrentCmdIndex((i) => Math.min(TOP_35_COMMANDS.length - 1, i + 1)),
          });
        }

        // Exit back to bash prompt button
        const exitLabel = 'Salir al prompt';
        const exitW = ctx.measureText(exitLabel).width + 24;
        const exitX = innerX + innerW - exitW;
        ctx.fillStyle = hoveredHitboxId === 'btn-exit-course' ? '#334155' : '#1E293B';
        drawRoundedRect(ctx, exitX, navY, exitW, navH, 7);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(exitLabel, exitX + 12, navY + navH / 2);

        hitboxes.push({
          id: 'btn-exit-course',
          x: exitX,
          y: navY,
          w: exitW,
          h: navH,
          cursor: 'pointer',
          onClick: () => setCourseRunning(false),
        });
      }
    } else if (activeTab === 'glossary') {
      // Glosario de los 35 Comandos Más Usados
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FFE600';
      ctx.fillText('GLOSARIO INTERACTIVO: LOS 35 COMANDOS MÁS USADOS DE GNU/LINUX', innerX, ty);
      ty += 28;

      // Category Filter Bar
      let catX = innerX;
      let catY = ty;
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      for (const cat of CATEGORIES) {
        const label = cat === 'Todos' ? 'Todos (35)' : cat;
        const cw = ctx.measureText(label).width + 20;
        if (catX + cw > innerX + innerW) {
          catX = innerX;
          catY += 32;
        }
        const isCatActive = glossaryCategory === cat;
        ctx.fillStyle = isCatActive ? '#22C55E' : '#1E293B';
        drawRoundedRect(ctx, catX, catY, cw, 26, 6);
        ctx.fill();
        ctx.fillStyle = isCatActive ? '#052E16' : '#CBD5E1';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, catX + 10, catY + 13);

        hitboxes.push({
          id: `cat-${cat}`,
          x: catX,
          y: catY,
          w: cw,
          h: 26,
          cursor: 'pointer',
          onClick: () => {
            setGlossaryCategory(cat);
            setGlossaryPage(0);
          },
        });

        catX += cw + 8;
      }

      ctx.textBaseline = 'top';
      ty = catY + 38;

      const filtered =
        glossaryCategory === 'Todos'
          ? TOP_35_COMMANDS
          : TOP_35_COMMANDS.filter((c) => c.category === glossaryCategory);

      const pageSize = isMobile ? 4 : 12;
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      const safePage = Math.min(glossaryPage, totalPages - 1);
      const visibleItems = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize);

      // Grid of commands
      const cols = isMobile ? 1 : 3;
      const gap = 10;
      const cellW = (innerW - gap * (cols - 1)) / cols;
      const cellH = isMobile ? 54 : 62;

      visibleItems.forEach((cmdItem, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = innerX + col * (cellW + gap);
        const cy = ty + row * (cellH + gap);
        const isSel = selectedGlossaryCmd.id === cmdItem.id;

        ctx.fillStyle = isSel ? '#1E293B' : '#111827';
        drawRoundedRect(ctx, cx, cy, cellW, cellH, 8);
        ctx.fill();
        ctx.strokeStyle = isSel ? '#FFE600' : '#263244';
        ctx.lineWidth = isSel ? 1.5 : 1;
        ctx.stroke();

        ctx.font = '700 13.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#4ADE80';
        ctx.fillText(`${String(cmdItem.id).padStart(2, '0')}. ${cmdItem.command}`, cx + 12, cy + 8);

        ctx.font = '400 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#94A3B8';
        const shortDesc = wrapTextLines(ctx, cmdItem.summary, cellW - 24)[0] || '';
        ctx.fillText(shortDesc, cx + 12, cy + 30);

        hitboxes.push({
          id: `gcmd-${cmdItem.id}`,
          x: cx,
          y: cy,
          w: cellW,
          h: cellH,
          cursor: 'pointer',
          onClick: () => setSelectedGlossaryCmd(cmdItem),
        });
      });

      const rowsCount = Math.ceil(visibleItems.length / cols);
      ty += rowsCount * (cellH + gap) + 10;

      // Pagination row if multiple pages
      if (totalPages > 1) {
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.textBaseline = 'middle';
        const prevBtnW = 84;
        ctx.fillStyle = safePage > 0 ? '#1E293B' : '#0F172A';
        drawRoundedRect(ctx, innerX, ty, prevBtnW, 28, 6);
        ctx.fill();
        ctx.fillStyle = safePage > 0 ? '#F8FAFC' : '#475569';
        ctx.fillText('← Ant.', innerX + 16, ty + 14);
        if (safePage > 0) {
          hitboxes.push({
            id: 'g-prev',
            x: innerX,
            y: ty,
            w: prevBtnW,
            h: 28,
            cursor: 'pointer',
            onClick: () => setGlossaryPage((p) => Math.max(0, p - 1)),
          });
        }

        ctx.fillStyle = '#94A3B8';
        ctx.fillText(`Página ${safePage + 1} / ${totalPages}`, innerX + prevBtnW + 14, ty + 14);

        const nextBtnX = innerX + prevBtnW + 110;
        const nextBtnW = 84;
        ctx.fillStyle = safePage < totalPages - 1 ? '#1E293B' : '#0F172A';
        drawRoundedRect(ctx, nextBtnX, ty, nextBtnW, 28, 6);
        ctx.fill();
        ctx.fillStyle = safePage < totalPages - 1 ? '#F8FAFC' : '#475569';
        ctx.fillText('Sig. →', nextBtnX + 18, ty + 14);
        if (safePage < totalPages - 1) {
          hitboxes.push({
            id: 'g-next',
            x: nextBtnX,
            y: ty,
            w: nextBtnW,
            h: 28,
            cursor: 'pointer',
            onClick: () => setGlossaryPage((p) => Math.min(totalPages - 1, p + 1)),
          });
        }
        ctx.textBaseline = 'top';
        ty += 38;
      }

      // Selected command detail strip
      const detailH = bodyY + bodyH - ty - 14;
      if (detailH > 70) {
        ctx.fillStyle = '#0F172A';
        drawRoundedRect(ctx, innerX, ty, innerW, detailH, 9);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = `700 ${isMobile ? 12.5 : 14}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#FFE600';
        const syntaxLine = wrapTextLines(ctx, `$ ${selectedGlossaryCmd.syntax}`, innerW - 28)[0] || '';
        ctx.fillText(syntaxLine, innerX + 14, ty + 12);

        ctx.font = `400 ${isMobile ? 12 : 13}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#E2E8F0';
        const dLines = wrapTextLines(
          ctx,
          `${selectedGlossaryCmd.summary} Operadores: ${selectedGlossaryCmd.operators}`,
          innerW - (isMobile ? 28 : 190)
        );
        dLines.slice(0, 3).forEach((dl, i) => {
          ctx.fillText(dl, innerX + 14, ty + 36 + i * 18);
        });

        // Practice button for selected command
        const pLabel = 'Probar en V/F →';
        const pW = 148;
        const pX = isMobile ? innerX + 14 : innerX + innerW - pW - 14;
        const pY = isMobile ? ty + detailH - 42 : ty + 16;
        ctx.fillStyle = '#22C55E';
        drawRoundedRect(ctx, pX, pY, pW, 32, 7);
        ctx.fill();
        ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#052E16';
        ctx.textBaseline = 'middle';
        ctx.fillText(pLabel, pX + 18, pY + 16);
        ctx.textBaseline = 'top';

        hitboxes.push({
          id: 'g-practice',
          x: pX,
          y: pY,
          w: pW,
          h: 32,
          cursor: 'pointer',
          onClick: () => {
            const targetIdx = TOP_35_COMMANDS.findIndex((c) => c.id === selectedGlossaryCmd.id);
            setCurrentCmdIndex(targetIdx >= 0 ? targetIdx : 0);
            setActiveTab('terminal');
            setCourseRunning(true);
          },
        });
      }
    } else {
      // Redes Híbridas y SSH Tab
      ctx.font = `700 ${isMobile ? 13 : 15}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#FFE600';
      for (const hl of wrapTextLines(
        ctx,
        'MÓDULO DE REDES EN LINUX, REDES HÍBRIDAS CON WINDOWS Y SERVIDORES SSH',
        innerW
      )) {
        ctx.fillText(hl, innerX, ty);
        ty += 22;
      }
      ty += 10;

      const blocks = [
        {
          title: '1. Diagnóstico de Red en Debian / Linux Mint',
          cmds: [
            'ip addr show          # Muestra interfaces e IPs locales',
            'ip route              # Verifica la puerta de enlace (gateway)',
            'ping -c 4 192.168.1.1 # Prueba conectividad con paquetes limitados',
            'ss -tulnp             # Inspecciona puertos TCP/UDP escuchando',
          ],
        },
        {
          title: '2. Redes Híbridas Linux ↔ Windows (Samba / OpenSSH)',
          cmds: [
            'sudo apt install samba smbclient  # Compartir carpetas con Windows',
            'smbclient -L //192.168.1.20 -U usuario # Listar recursos SMB',
            'sudo ufw allow ssh && sudo ufw allow samba # Reglas de firewall',
          ],
        },
        {
          title: '3. Instalación y Manejo de Servidores con SSH',
          cmds: [
            'sudo apt update && sudo apt install openssh-server',
            'sudo systemctl enable --now ssh   # Activa demonio sshd',
            'ssh ariel@192.168.1.50 -p 22      # Conexión cifrada al servidor',
            'scp respaldo.tar.gz ariel@192.168.1.50:/home/ariel/',
          ],
        },
      ];

      for (const sec of blocks) {
        ctx.font = `700 ${isMobile ? 12.5 : 14}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#38BDF8';
        ctx.fillText(sec.title, innerX, ty);
        ty += 22;

        const boxH = sec.cmds.length * 21 + 14;
        ctx.fillStyle = '#111827';
        drawRoundedRect(ctx, innerX, ty, innerW, boxH, 8);
        ctx.fill();
        ctx.strokeStyle = '#263244';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = `${isMobile ? 10.5 : 13}px "JetBrains Mono", monospace`;
        sec.cmds.forEach((line, idx) => {
          const [cmdPart, commentPart] = line.split('#');
          const safeCmd = isMobile ? wrapTextLines(ctx, cmdPart.trim(), innerW - 24)[0] : cmdPart;
          ctx.fillStyle = '#4ADE80';
          ctx.fillText(safeCmd, innerX + 12, ty + 9 + idx * 21);
          if (commentPart && !isMobile) {
            const cw = ctx.measureText(cmdPart).width;
            ctx.fillStyle = '#64748B';
            ctx.fillText('#' + commentPart, innerX + 12 + cw, ty + 9 + idx * 21);
          }
        });
        ty += boxH + 14;
      }

      const backLabel = '← Volver a la terminal (./cursoLFP.sh)';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      const backW = Math.min(innerW, ctx.measureText(backLabel).width + 28);
      ctx.fillStyle = '#22C55E';
      drawRoundedRect(ctx, innerX, ty, backW, 38, 8);
      ctx.fill();
      ctx.fillStyle = '#052E16';
      ctx.textBaseline = 'middle';
      ctx.fillText(backLabel, innerX + 14, ty + 19);

      hitboxes.push({
        id: 'net-back',
        x: innerX,
        y: ty,
        w: backW,
        h: 38,
        cursor: 'pointer',
        onClick: startCourseScript,
      });
    }

    // Terminal bottom bar
    const footY = termY + termHeight - footerH;
    ctx.fillStyle = '#141B26';
    ctx.fillRect(termX, footY, termW, footerH);
    ctx.fillStyle = '#243044';
    ctx.fillRect(termX, footY, termW, 1);

    ctx.font = '500 11.5px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4ADE80';
    ctx.fillText('GNU bash 5.2', termX + 18, footY + footerH / 2);

    const rightFooter = isMobile
      ? 'cursoLFP.sh · 35 comandos'
      : 'Ariel A. Deplante · Debian / Linux Mint · ./cursoLFP.sh · UTF-8';
    const rfw = ctx.measureText(rightFooter).width;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(rightFooter, termX + termW - rfw - 18, footY + footerH / 2);

    ctx.restore();
    hitboxesRef.current = hitboxes;
  }, [
    activeTab,
    commandInput,
    courseRunning,
    currentCmdIndex,
    glossaryCategory,
    glossaryPage,
    handleDownloadPng,
    hoveredHitboxId,
    logs,
    selectedGlossaryCmd,
    startCourseScript,
    userAnswers,
    viewportWidth,
    cursorVisible,
  ]);

  useEffect(() => {
    if (fontsReady) {
      drawCanvas();
    }
  }, [fontsReady, drawCanvas]);

  // Global keyboard handler so user can type ./cursoLFP.sh or use V/F shortcuts seamlessly
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'terminal') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (courseRunning) {
        const key = e.key.toLowerCase();
        const current = TOP_35_COMMANDS[currentCmdIndex];
        if (key === 'v') {
          setUserAnswers((prev) => ({ ...prev, [current.id]: true }));
        } else if (key === 'f') {
          setUserAnswers((prev) => ({ ...prev, [current.id]: false }));
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setCurrentCmdIndex((i) => Math.min(TOP_35_COMMANDS.length - 1, i + 1));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setCurrentCmdIndex((i) => Math.max(0, i - 1));
        } else if (e.key === 'Escape') {
          setCourseRunning(false);
        }
        return;
      }

      if (document.activeElement === inputRef.current) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        executeTerminalCommand(commandInput);
        setCommandInput('');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setCommandInput((prev) => prev.slice(0, -1));
      } else if (e.key.length === 1) {
        e.preventDefault();
        setCommandInput((prev) => prev + e.key);
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [activeTab, commandInput, courseRunning, currentCmdIndex, executeTerminalCommand]);

  const findHitbox = (clientX: number, clientY: number): Hitbox | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Check in reverse so topmost interactive element wins
    for (let i = hitboxesRef.current.length - 1; i >= 0; i--) {
      const hb = hitboxesRef.current[i];
      if (x >= hb.x && x <= hb.x + hb.w && y >= hb.y && y <= hb.y + hb.h) {
        return hb;
      }
    }
    return null;
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hb = findHitbox(e.clientX, e.clientY);
    const nextId = hb ? hb.id : null;
    if (nextId !== hoveredHitboxId) {
      setHoveredHitboxId(nextId);
    }
    setCursorStyle(hb?.cursor ?? 'default');
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hb = findHitbox(e.clientX, e.clientY);
    if (hb) {
      hb.onClick();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeTerminalCommand(commandInput);
      setCommandInput('');
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#005A9E] relative select-none">
      <canvas
        ref={canvasRef}
        onMouseMove={handleCanvasMove}
        onMouseLeave={() => {
          setHoveredHitboxId(null);
          setCursorStyle('default');
        }}
        onClick={handleCanvasClick}
        style={{ cursor: cursorStyle }}
        aria-label="Página HTML5 Canvas del Curso de GNU/Linux por Ariel A. Deplante con terminal Linux moderna interactiva"
        className="block w-full"
      />

      <section
        aria-label="Video de instalación de Linux Mint"
        className="w-full bg-[#005A9E] px-[6px] sm:px-[14px] pb-6"
      >
        <div className="relative pb-[56.25%] h-0 overflow-hidden max-w-full rounded-[14px] border-[1.5px] border-[#334155] bg-[#0B0F17] shadow-[0_14px_32px_rgba(2,6,23,0.55)]">
          <iframe
            className="absolute top-0 left-0 w-full h-full border-0"
            src="https://www.youtube.com/embed/-rfI8crYh8s"
            title="Adiós Windows: Instala Linux Mint desde CERO en tu PC Guía COMPLETA 2025"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </section>

      <section
        aria-label="Acceso a máquinas virtuales y descarga del curso"
        className="w-full bg-[#005A9E] px-[6px] sm:px-[14px] pb-12 flex flex-col items-center gap-5"
      >
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="https://www.onworks.net/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border-2 border-[#09090B] bg-[#FFE600] px-6 py-3.5 text-center font-bold text-[#09090B] text-sm sm:text-base shadow-[0_8px_20px_rgba(2,6,23,0.35)] transition-transform duration-150 hover:bg-[#FFF04D] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            MAQUINAS VIRTUALES PARA PRACTICAR LOS COMANDOS
          </a>

          <a
            href="https://www.mediafire.com/file/uyj3hqh57aaqqll/Material.zip/file"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border-2 border-[#09090B] bg-[#22C55E] px-6 py-3.5 text-center font-bold text-[#052E16] text-sm sm:text-base shadow-[0_8px_20px_rgba(2,6,23,0.35)] transition-transform duration-150 hover:bg-[#4ADE80] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            CURSO DE LINUX PARA BAJAR
          </a>
        </div>

        <div className="max-w-4xl w-full rounded-xl border-2 border-[#09090B] bg-[#FFE600] px-5 py-4 sm:px-7 sm:py-5 text-[#09090B] shadow-[0_10px_24px_rgba(2,6,23,0.35)] flex flex-col items-center gap-4 text-center">
          <p className="font-bold text-sm sm:text-base md:text-lg leading-relaxed">
            PRECIO DEL CURSO 100.000$ Pesos Argentinos enviar mensaje al +541127427996 para recibir la contraseña despues de pagar por mercado pago:
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 rounded-lg bg-white px-5 py-3 border border-slate-200 shadow-sm">
            {/* Logo Mercado Pago */}
            <div className="flex items-center gap-2.5" aria-label="Logo de Mercado Pago">
              <svg
                width="44"
                height="30"
                viewBox="0 0 44 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <ellipse cx="22" cy="15" rx="20.5" ry="13.5" fill="#FFFFFF" stroke="#009EE3" strokeWidth="2.5" />
                <path
                  d="M11.5 14.2C14.2 11.4 17.5 11.5 20 13.7L22 15.4L24.3 13.5C26.7 11.5 30 11.6 32.5 14.2"
                  stroke="#009EE3"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14.5 17.2C16.8 19.3 20.1 19.3 22.3 17.4L24.1 15.8M19.8 15.8L22.2 18C24.2 19.7 27.3 19.5 29.5 17.2"
                  stroke="#002F6C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-extrabold tracking-tight text-lg text-[#009EE3]">
                mercado <span className="text-[#002F6C]">pago</span>
              </span>
            </div>

            <span className="hidden sm:inline text-slate-300" aria-hidden="true">|</span>

            <div className="flex items-center gap-2.5">
              <span className="font-mono font-bold text-base sm:text-lg text-[#09090B]">
                Alias: dmm777.mp
              </span>
              <button
                type="button"
                onClick={handleCopyAlias}
                className="rounded-md bg-[#009EE3] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#007EB8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002F6C] cursor-pointer"
              >
                {aliasCopied ? '¡Copiado!' : 'Copiar alias'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Hidden accessible keyboard input for real terminal typing on desktop and mobile */}
      <input
        ref={inputRef}
        type="text"
        value={commandInput}
        onChange={(e) => setCommandInput(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Entrada de comandos de la terminal Linux (escribe ./cursoLFP.sh)"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="fixed opacity-0 pointer-events-none w-px h-px top-0 left-0"
      />
    </main>
  );
};
