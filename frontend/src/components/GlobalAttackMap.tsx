import React, { useEffect, useRef, useState, useMemo } from 'react';
import { 
  Globe, Shield, Play, Pause, Radio, Zap
} from 'lucide-react';
import soundEngine from '../utils/soundEngine';

// Detailed vector polygon outlines for world continents (Mercator/Equirectangular projection)
const CONTINENT_POLYGONS: [number, number][][] = [
  // North America (Mainland, Alaska, Canada, USA, Mexico)
  [
    [-168, 65], [-160, 71], [-140, 70], [-120, 69], [-95, 70], [-80, 74], [-62, 82],
    [-60, 62], [-65, 45], [-70, 42], [-75, 35], [-80, 25], [-82, 23], [-88, 21],
    [-90, 16], [-84, 9], [-77, 8], [-80, 15], [-97, 18], [-105, 20], [-110, 23],
    [-115, 30], [-120, 34], [-124, 40], [-125, 49], [-130, 54], [-136, 58], [-150, 60],
    [-162, 55], [-168, 65]
  ],
  // Greenland
  [
    [-44, 60], [-30, 65], [-20, 76], [-28, 83], [-50, 83], [-58, 76], [-50, 65], [-44, 60]
  ],
  // South America
  [
    [-77, 8], [-72, 12], [-60, 10], [-50, 3], [-35, -5], [-35, -10], [-38, -15],
    [-42, -23], [-50, -30], [-58, -38], [-65, -45], [-68, -55], [-74, -52], [-74, -40],
    [-71, -30], [-76, -15], [-80, -5], [-80, 2], [-77, 8]
  ],
  // Europe (Western, Central, Scandinavia, Mediterranean)
  [
    [-9, 36], [-9, 43], [-1, 46], [-5, 48], [2, 51], [8, 54], [8, 58], [12, 56],
    [10, 60], [5, 62], [14, 68], [24, 71], [30, 70], [32, 60], [28, 55], [30, 46],
    [24, 40], [22, 38], [16, 40], [14, 37], [8, 44], [3, 42], [-3, 37], [-9, 36]
  ],
  // Great Britain & Ireland
  [
    [-5, 50], [1.5, 52], [-0.5, 58], [-5, 58], [-5, 54], [-5, 50]
  ],
  // Africa
  [
    [-17, 32], [-5, 36], [10, 37], [25, 32], [32, 31], [34, 28], [43, 12], [51, 11],
    [45, 0], [40, -10], [35, -20], [32, -28], [26, -34], [18, -34], [12, -20], [9, -5],
    [4, 5], [-5, 5], [-15, 12], [-17, 21], [-17, 32]
  ],
  // Madagascar
  [
    [44, -12], [50, -14], [47, -25], [43, -25], [44, -12]
  ],
  // Eurasia / Asia (Russia, China, India, SE Asia, Middle East)
  [
    [30, 70], [40, 68], [60, 73], [80, 73], [100, 76], [120, 73], [140, 72], [170, 67],
    [180, 65], [170, 60], [160, 55], [145, 45], [132, 43], [130, 38], [122, 30],
    [120, 22], [108, 18], [105, 10], [100, 4], [104, 1], [98, 10], [90, 22], [82, 16],
    [80, 8], [76, 15], [70, 22], [62, 25], [58, 24], [50, 28], [44, 15], [35, 28],
    [36, 36], [42, 42], [50, 40], [52, 50], [60, 55], [70, 52], [80, 50], [90, 53],
    [110, 50], [120, 53], [130, 50], [130, 60], [110, 65], [90, 65], [70, 65], [50, 65],
    [32, 60], [30, 70]
  ],
  // Japan
  [
    [130, 32], [135, 34], [140, 36], [145, 44], [141, 45], [138, 38], [130, 32]
  ],
  // Australia & New Zealand
  [
    [114, -22], [120, -14], [136, -12], [142, -11], [146, -18], [153, -28], [150, -37],
    [140, -38], [130, -32], [115, -34], [113, -26], [114, -22]
  ],
  [
    [168, -36], [178, -38], [174, -46], [166, -46], [168, -36]
  ],
];

// Target SOC Hubs (Defense Nodes)
const TARGET_HUBS = [
  { id: 'us-east', name: 'US-East SOC HQ', lon: -77.03, lat: 38.9, city: 'Washington DC', ip: '10.0.0.1', status: 'SHIELD ACTIVE' },
  { id: 'us-west', name: 'US-West DataCenter', lon: -122.41, lat: 37.77, city: 'San Francisco', ip: '10.0.1.50', status: 'SHIELD ACTIVE' },
  { id: 'eu-central', name: 'EU-Central Node', lon: 8.68, lat: 50.11, city: 'Frankfurt', ip: '10.0.2.15', status: 'SHIELD ACTIVE' },
  { id: 'apac-hub', name: 'APAC Threat Gateway', lon: 103.81, lat: 1.35, city: 'Singapore', ip: '10.0.3.88', status: 'SHIELD ACTIVE' },
  { id: 'au-node', name: 'ANZ Defense Core', lon: 151.2, lat: -33.86, city: 'Sydney', ip: '10.0.4.12', status: 'SHIELD ACTIVE' },
];

// Major Threat Origin Episenters
const THREAT_ORIGINS = [
  { country: 'United States', code: 'US', lon: -98.5, lat: 39.8, ip: '198.51.100.23', flag: '🇺🇸', weight: 250, color: '#ff1744' },
  { country: 'Russia', code: 'RU', lon: 37.6, lat: 55.75, ip: '194.26.29.112', flag: '🇷🇺', weight: 142, color: '#ff1744' },
  { country: 'China', code: 'CN', lon: 116.4, lat: 39.9, ip: '103.251.167.20', flag: '🇨🇳', weight: 95, color: '#ff6d00' },
  { country: 'Netherlands', code: 'NL', lon: 4.9, lat: 52.37, ip: '185.220.101.44', flag: '🇳🇱', weight: 62, color: '#ffc400' },
  { country: 'Germany', code: 'DE', lon: 13.4, lat: 52.52, ip: '178.62.204.88', flag: '🇩🇪', weight: 42, color: '#ff9100' },
  { country: 'Brazil', code: 'BR', lon: -46.6, lat: -23.5, ip: '177.18.23.90', flag: '🇧🇷', weight: 35, color: '#00e5ff' },
  { country: 'Iran', code: 'IR', lon: 51.4, lat: 35.7, ip: '91.240.118.52', flag: '🇮🇷', weight: 29, color: '#ff1744' },
  { country: 'North Korea', code: 'KP', lon: 125.7, lat: 39.0, ip: '175.45.176.1', flag: '🇰🇵', weight: 24, color: '#ff1744' },
];

const ATTACK_VECTORS = [
  { name: 'Brute Force', percentage: 38, count: 228, color: '#ff1744', severity: 'CRITICAL', mitre: 'T1110' },
  { name: 'Malware', percentage: 24, count: 144, color: '#ff6d00', severity: 'HIGH', mitre: 'T1204' },
  { name: 'Phishing', percentage: 18, count: 108, color: '#ffc400', severity: 'MEDIUM', mitre: 'T1566' },
  { name: 'Injection', percentage: 12, count: 72, color: '#00e5ff', severity: 'HIGH', mitre: 'T1190' },
  { name: 'Other', percentage: 8, count: 50, color: '#a855f7', severity: 'LOW', mitre: 'T1071' },
];

interface LiveAttackArc {
  id: string;
  origin: typeof THREAT_ORIGINS[0];
  target: typeof TARGET_HUBS[0];
  attackVector: typeof ATTACK_VECTORS[0];
  progress: number;
  speed: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  arcHeight: number;
  color: string;
  createdAt: number;
}

interface ImpactRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

export const GlobalAttackMap: React.FC<{ initialTimeRange?: string }> = ({ initialTimeRange = '24h' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [timeRange, setTimeRange] = useState<string>(initialTimeRange);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [hoveredNode, setHoveredNode] = useState<any | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [attackSpeed, setAttackSpeed] = useState<number>(1);
  const [totalAttacksCount, setTotalAttacksCount] = useState<number>(602);
  const [liveArcCount, setLiveArcCount] = useState<number>(18);
  const [interceptedRate, setInterceptedRate] = useState<number>(99.4);
  const [latestFeed, setLatestFeed] = useState<string>(
    'New IoC: Malicious IP 185.220.101.45 observed in attacks | Malware Campaign "Luminous Manticore" targeting financial sector | Critical Vulnerability CVE-2024-3094 detected in network'
  );

  // Maintain active animated arcs and shockwave impacts in ref to avoid re-render stutter
  const arcsRef = useRef<LiveAttackArc[]>([]);
  const ripplesRef = useRef<ImpactRipple[]>([]);
  const animFrameIdRef = useRef<number | null>(null);
  const globeAngleRef = useRef<number>(0);

  // Map projection helpers
  const project2D = (lon: number, lat: number, width: number, height: number): [number, number] => {
    // Equirectangular cylindrical projection with padding
    const paddingX = width * 0.03;
    const paddingY = height * 0.06;
    const mapW = width - paddingX * 2;
    const mapH = height - paddingY * 2;

    const x = paddingX + ((lon + 180) / 360) * mapW;
    const y = paddingY + ((88 - lat) / 168) * mapH;
    return [x, y];
  };

  const project3D = (
    lon: number,
    lat: number,
    cx: number,
    cy: number,
    radius: number,
    rot: number
  ): { x: number; y: number; visible: boolean } => {
    const radLon = ((lon + 180) * Math.PI) / 180 + rot;
    const radLat = (lat * Math.PI) / 180;

    const x = cx + radius * Math.cos(radLat) * Math.sin(radLon);
    const y = cy - radius * Math.sin(radLat);
    const visible = Math.cos(radLat) * Math.cos(radLon) > -0.25;

    return { x, y, visible };
  };

  // Spawn new dynamic attack arc
  const spawnArc = (width: number, height: number) => {
    const origin = THREAT_ORIGINS[Math.floor(Math.random() * THREAT_ORIGINS.length)];
    const target = TARGET_HUBS[Math.floor(Math.random() * TARGET_HUBS.length)];
    const vector = ATTACK_VECTORS[Math.floor(Math.random() * ATTACK_VECTORS.length)];

    const [sx, sy] = project2D(origin.lon, origin.lat, width, height);
    const [tx, ty] = project2D(target.lon, target.lat, width, height);

    const dist = Math.hypot(tx - sx, ty - sy);
    const arcHeight = Math.min(120, Math.max(35, dist * 0.28));

    const newArc: LiveAttackArc = {
      id: Math.random().toString(36).substring(2, 9),
      origin,
      target,
      attackVector: vector,
      progress: 0,
      speed: (0.007 + Math.random() * 0.009) * attackSpeed,
      startX: sx,
      startY: sy,
      endX: tx,
      endY: ty,
      arcHeight,
      color: origin.color || vector.color,
      createdAt: Date.now(),
    };

    arcsRef.current.push(newArc);
    if (arcsRef.current.length > 28) {
      arcsRef.current.shift();
    }
    setLiveArcCount(arcsRef.current.length);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 760);
    let height = (canvas.height = Math.max(380, Math.min(520, width * 0.52)));

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = Math.max(380, Math.min(520, width * 0.52));
    };

    window.addEventListener('resize', handleResize);

    // Initial batch of arcs
    for (let i = 0; i < 7; i++) {
      spawnArc(width, height);
    }

    const spawnTimer = setInterval(() => {
      if (isPlaying && canvas) {
        spawnArc(width, height);
      }
    }, 1100 / attackSpeed);

    const telemetryTimer = setInterval(() => {
      setTotalAttacksCount((prev) => prev + Math.floor(1 + Math.random() * 3));
      setInterceptedRate(+(99.1 + Math.random() * 0.8).toFixed(1));
    }, 2800);

    const tickerTimer = setInterval(() => {
      const feeds = [
        'New IoC: Malicious IP 185.220.101.45 observed in attacks | Malware Campaign "Luminous Manticore" targeting financial sector | Critical Vulnerability CVE-2024-3094 detected in network',
        'High Velocity SYN Flood detected from 194.26.29.112 -> 10.0.0.1 (US-East Gateway) | Automated firewall rule applied',
        'APT29 Lateral Movement attempt blocked on SMB port 445 | Credential theft mitigation active',
        'Log4Shell JNDI exploit attempt intercepted from 45.33.32.156 | WAF signature #9822 matched and quarantined',
        'Stealth Port Scan sweep neutralized from 171.25.193.77 (RU) | Zero egress allowed',
      ];
      setLatestFeed(feeds[Math.floor(Math.random() * feeds.length)]);
    }, 7000);

    // ─── Render Loop ───
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (viewMode === '2d') {
        // ─── 2D Flat Cyber World Map ───

        // 1. Deep OLED Grid & Ocean Atmospherics
        const oceanGradient = ctx.createLinearGradient(0, 0, width, height);
        oceanGradient.addColorStop(0, '#060b18');
        oceanGradient.addColorStop(0.5, '#040711');
        oceanGradient.addColorStop(1, '#02040a');
        ctx.fillStyle = oceanGradient;
        ctx.fillRect(0, 0, width, height);

        // Latitude / Longitude Cyber Lines
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
        ctx.lineWidth = 0.75;
        ctx.setLineDash([3, 5]);

        // Longitudes
        for (let lon = -150; lon <= 150; lon += 30) {
          const [gx] = project2D(lon, 0, width, height);
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, height);
          ctx.stroke();
        }

        // Latitudes
        for (let lat = -60; lat <= 80; lat += 20) {
          const [, gy] = project2D(0, lat, width, height);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(width, gy);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // 2. Draw Vector Continents
        CONTINENT_POLYGONS.forEach((polygon) => {
          if (polygon.length < 3) return;
          ctx.beginPath();
          const [startLon, startLat] = polygon[0];
          const [sx, sy] = project2D(startLon, startLat, width, height);
          ctx.moveTo(sx, sy);

          for (let i = 1; i < polygon.length; i++) {
            const [lon, lat] = polygon[i];
            const [px, py] = project2D(lon, lat, width, height);
            ctx.lineTo(px, py);
          }
          ctx.closePath();

          // Continent Fill (Dark Slate Cyber Tech)
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.fill();

          // Continent Glowing Border
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        });

        // 3. Draw Defense Target Nodes (Green / Cyan Protected SOCs)
        const now = Date.now();
        TARGET_HUBS.forEach((target) => {
          const [tx, ty] = project2D(target.lon, target.lat, width, height);

          // Pulsing Shield Rings
          const pulse = (now % 2400) / 2400;
          ctx.beginPath();
          ctx.arc(tx, ty, 6 + pulse * 14, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 255, 136, ${Math.max(0, 0.6 - pulse * 0.6)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Core Protected Node
          ctx.beginPath();
          ctx.arc(tx, ty, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#00ff88';
          ctx.shadowColor = '#00ff88';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Mini Label
          ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillText(target.name.split(' ')[0], tx + 8, ty + 3);
        });

        // 4. Draw Threat Origin Nodes (Pulsing Red / Amber)
        THREAT_ORIGINS.forEach((origin) => {
          const [ox, oy] = project2D(origin.lon, origin.lat, width, height);

          const ping = ((now + origin.weight * 10) % 2000) / 2000;
          ctx.beginPath();
          ctx.arc(ox, oy, 4 + ping * 12, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 23, 68, ${Math.max(0, 0.7 - ping * 0.7)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ox, oy, 4, 0, Math.PI * 2);
          ctx.fillStyle = origin.color || '#ff1744';
          ctx.shadowColor = origin.color || '#ff1744';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        });

        // 5. Draw Attack Arcs & Laser Projectiles
        for (let i = arcsRef.current.length - 1; i >= 0; i--) {
          const arc = arcsRef.current[i];
          if (isPlaying) {
            arc.progress += arc.speed;
          }

          // Compute latest screen positions (in case of window resize)
          const [sx, sy] = project2D(arc.origin.lon, arc.origin.lat, width, height);
          const [tx, ty] = project2D(arc.target.lon, arc.target.lat, width, height);

          const midX = (sx + tx) / 2;
          const midY = (sy + ty) / 2 - arc.arcHeight;

          // Parabolic Bezier formula: B(t) = (1-t)^2*P0 + 2(1-t)t*P1 + t^2*P2
          const t = Math.min(1, arc.progress);
          const headX = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * midX + t * t * tx;
          const headY = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * midY + t * t * ty;

          // Draw Glowing Trail
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(midX, midY, headX, headY);
          ctx.strokeStyle = arc.color + '55';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Draw Leading Laser Head
          ctx.beginPath();
          ctx.arc(headX, headY, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = arc.color;
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;

          // If reached target, trigger impact ripple and remove arc
          if (arc.progress >= 1) {
            ripplesRef.current.push({
              x: tx,
              y: ty,
              radius: 2,
              maxRadius: 28,
              color: arc.color,
              alpha: 0.85,
            });
            arcsRef.current.splice(i, 1);
          }
        }

        // 6. Draw Impact Shockwaves
        for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
          const rip = ripplesRef.current[i];
          rip.radius += 1.2;
          rip.alpha -= 0.035;

          if (rip.alpha <= 0 || rip.radius >= rip.maxRadius) {
            ripplesRef.current.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
          ctx.strokeStyle = rip.color;
          ctx.globalAlpha = Math.max(0, rip.alpha);
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }

      } else {
        // ─── 3D Cyber Rotating Globe Mode ───
        globeAngleRef.current += 0.005 * attackSpeed;
        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(width, height) * 0.42;

        // Atmosphere glow
        const glow = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 1.3);
        glow.addColorStop(0, 'rgba(0, 240, 255, 0.12)');
        glow.addColorStop(0.8, 'rgba(0, 240, 255, 0.02)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        // Outer Ring
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 3D Continents Points
        CONTINENT_POLYGONS.forEach((polygon) => {
          ctx.beginPath();
          let started = false;
          polygon.forEach(([lon, lat]) => {
            const p = project3D(lon, lat, cx, cy, radius, globeAngleRef.current);
            if (p.visible) {
              if (!started) {
                ctx.moveTo(p.x, p.y);
                started = true;
              } else {
                ctx.lineTo(p.x, p.y);
              }
            }
          });
          if (started) {
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        });

        // 3D Target Nodes
        TARGET_HUBS.forEach((target) => {
          const p = project3D(target.lon, target.lat, cx, cy, radius, globeAngleRef.current);
          if (p.visible) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#00ff88';
            ctx.shadowColor = '#00ff88';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        });

        // 3D Origins & Arcs
        THREAT_ORIGINS.forEach((origin) => {
          const p = project3D(origin.lon, origin.lat, cx, cy, radius, globeAngleRef.current);
          if (p.visible) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = origin.color;
            ctx.shadowColor = origin.color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        });
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      clearInterval(spawnTimer);
      clearInterval(telemetryTimer);
      clearInterval(tickerTimer);
    };
  }, [isPlaying, viewMode, attackSpeed]);

  // Handle Canvas Mouse Move for Tooltips
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let found: any = null;

    // Check target hubs
    TARGET_HUBS.forEach((target) => {
      const [tx, ty] = project2D(target.lon, target.lat, canvas.width, canvas.height);
      if (Math.hypot(mouseX - tx, mouseY - ty) < 14) {
        found = {
          type: 'DEFENSE_TARGET',
          title: target.name,
          subtitle: `${target.city} • IP: ${target.ip}`,
          status: target.status,
          badgeColor: 'var(--accent-green)',
        };
      }
    });

    // Check origins
    if (!found) {
      THREAT_ORIGINS.forEach((origin) => {
        const [ox, oy] = project2D(origin.lon, origin.lat, canvas.width, canvas.height);
        if (Math.hypot(mouseX - ox, mouseY - oy) < 14) {
          found = {
            type: 'THREAT_EPICENTER',
            title: `${origin.flag} ${origin.country} (${origin.code})`,
            subtitle: `Adversary Gateway IP: ${origin.ip}`,
            status: `${origin.weight} Threat Events (24h)`,
            badgeColor: origin.color || 'var(--severity-critical)',
          };
        }
      });
    }

    setHoveredNode(found);
    if (found) {
      setTooltipPos({ x: mouseX + 16, y: mouseY - 10 });
    } else {
      setTooltipPos(null);
    }
  };

  const maxOriginWeight = useMemo(() => Math.max(...THREAT_ORIGINS.map((o) => o.weight)), []);

  return (
    <div
      className="card global-attack-map-card"
      style={{
        padding: '0px',
        overflow: 'hidden',
        position: 'relative',
        border: '1px solid rgba(0, 240, 255, 0.22)',
        background: 'rgba(6, 10, 20, 0.95)',
        boxShadow: '0 16px 48px rgba(0, 0, 0, 0.7), 0 0 30px rgba(0, 240, 255, 0.08)',
        marginBottom: '24px',
      }}
    >
      {/* ─── Top Header Bar ─── */}
      <div
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(10, 16, 30, 0.75)',
          backdropFilter: 'blur(12px)',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(0, 240, 255, 0.12)',
              border: '1px solid rgba(0, 240, 255, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-cyan)',
            }}
          >
            <Globe size={18} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '0.4px', margin: 0 }}>
                Real-time Attack Map
              </h3>
              <span
                style={{
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent-green)',
                  background: 'rgba(0, 255, 136, 0.12)',
                  border: '1px solid rgba(0, 255, 136, 0.3)',
                  padding: '2px 7px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00ff88', animation: 'ping 1.2s infinite' }} />
                LIVE STREAM
              </span>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Autonomous global threat trajectories & distributed origin forensics
            </p>
          </div>
        </div>

        {/* Header Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Time Range Dropdown */}
          <select
            value={timeRange}
            onChange={(e) => {
              soundEngine.playClick();
              setTimeRange(e.target.value);
            }}
            style={{
              background: 'rgba(14, 22, 42, 0.9)',
              border: '1px solid var(--border-primary)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              padding: '6px 12px',
              borderRadius: '6px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
            }}
          >
            <option value="realtime">Live Real-time</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          {/* 2D / 3D Mode Toggle */}
          <div style={{ display: 'flex', background: 'rgba(14, 22, 42, 0.9)', borderRadius: '6px', border: '1px solid var(--border-primary)', padding: '2px' }}>
            <button
              onClick={() => { soundEngine.playClick(); setViewMode('2d'); }}
              style={{
                background: viewMode === '2d' ? 'var(--role-accent)' : 'transparent',
                color: viewMode === '2d' ? '#000' : 'var(--text-secondary)',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              2D World
            </button>
            <button
              onClick={() => { soundEngine.playClick(); setViewMode('3d'); }}
              style={{
                background: viewMode === '3d' ? 'var(--role-accent)' : 'transparent',
                color: viewMode === '3d' ? '#000' : 'var(--text-secondary)',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              3D Sphere
            </button>
          </div>

          {/* Speed Toggle */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              soundEngine.playClick();
              setAttackSpeed((s) => (s === 1 ? 2 : s === 2 ? 3 : 1));
            }}
            title="Adjust Attack Stream Velocity"
            style={{ padding: '4px 8px', fontSize: '11px', fontFamily: 'var(--font-mono)', gap: '4px' }}
          >
            <Zap size={11} style={{ color: 'var(--accent-cyan)' }} /> {attackSpeed}x
          </button>

          {/* Play/Pause Button */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              soundEngine.playClick();
              setIsPlaying(!isPlaying);
            }}
            title={isPlaying ? 'Pause simulation stream' : 'Resume simulation stream'}
            style={{ padding: '6px 10px' }}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>
      </div>

      {/* ─── Main Grid: Left Stats + Center Map Canvas ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '420px' }}>
        
        {/* ─── LEFT SUB-PANEL: Top Attacking Countries & Attack Types ─── */}
        <div
          style={{
            borderRight: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(8, 13, 24, 0.7)',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          {/* Top Attacking Countries */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-secondary)' }}>
                Top Attacking Countries
              </span>
              <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>24h</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {THREAT_ORIGINS.slice(0, 5).map((origin) => {
                const percent = Math.round((origin.weight / maxOriginWeight) * 100);
                return (
                  <div key={origin.code} style={{ fontSize: '11px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontWeight: 500 }}>
                        <span>{origin.flag}</span>
                        <span>{origin.country}</span>
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: origin.color }}>
                        {origin.weight}
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${percent}%`,
                          height: '100%',
                          background: `linear-gradient(90deg, ${origin.color}88, ${origin.color})`,
                          borderRadius: '2px',
                          boxShadow: `0 0 6px ${origin.color}66`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attack Types Breakdown */}
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-secondary)' }}>
                Attack Types
              </span>
              <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                {totalAttacksCount} Total
              </span>
            </div>

            {/* Circular Donut Representation + Legend */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              {/* Donut Graphic */}
              <div style={{ position: 'relative', width: '74px', height: '74px', flexShrink: 0 }}>
                <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                  {/* Background Circle */}
                  <circle cx="18" cy="18" r="14" fill="transparent" stroke="rgba(255,255,255,0.06)" strokeWidth="4.5" />
                  
                  {/* Slices */}
                  {ATTACK_VECTORS.map((v, idx) => {
                    let prevOffset = 0;
                    for (let j = 0; j < idx; j++) {
                      prevOffset += ATTACK_VECTORS[j].percentage;
                    }
                    const strokeDasharray = `${v.percentage} ${100 - v.percentage}`;
                    const strokeDashoffset = -prevOffset;
                    return (
                      <circle
                        key={v.name}
                        cx="18"
                        cy="18"
                        r="14"
                        fill="transparent"
                        stroke={v.color}
                        strokeWidth="4.5"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                      />
                    );
                  })}
                </svg>
                {/* Center Number */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>{totalAttacksCount}</span>
                </div>
              </div>

              {/* Legend List */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {ATTACK_VECTORS.map((item) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: item.color }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: item.color }}>
                      {item.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick HUD Metrics */}
          <div
            style={{
              marginTop: 'auto',
              background: 'rgba(14, 22, 42, 0.6)',
              border: '1px solid rgba(0, 240, 255, 0.15)',
              borderRadius: '8px',
              padding: '8px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Shield size={11} /> DEFENSE: {interceptedRate}%
            </span>
            <span style={{ color: 'var(--severity-critical)' }}>
              ARCS: {liveArcCount}
            </span>
          </div>
        </div>

        {/* ─── RIGHT CANVAS: Interactive World Map ─── */}
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#030611' }}>
          <canvas
            ref={canvasRef}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={() => { setHoveredNode(null); setTooltipPos(null); }}
            style={{ width: '100%', height: '100%', display: 'block', cursor: hoveredNode ? 'pointer' : 'default' }}
          />

          {/* Interactive Floating Tooltip */}
          {hoveredNode && tooltipPos && (
            <div
              style={{
                position: 'absolute',
                left: `${tooltipPos.x}px`,
                top: `${tooltipPos.y}px`,
                pointerEvents: 'none',
                background: 'rgba(10, 16, 30, 0.95)',
                border: `1px solid ${hoveredNode.badgeColor}`,
                boxShadow: `0 8px 32px rgba(0,0,0,0.8), 0 0 15px ${hoveredNode.badgeColor}44`,
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '11px',
                zIndex: 40,
                minWidth: '180px',
                backdropFilter: 'blur(8px)',
                animation: 'fade-in 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, color: '#fff', fontSize: '12px' }}>{hoveredNode.title}</span>
                <span
                  style={{
                    fontSize: '9px',
                    fontFamily: 'var(--font-mono)',
                    color: hoveredNode.badgeColor,
                    background: `${hoveredNode.badgeColor}22`,
                    padding: '1px 5px',
                    borderRadius: '4px',
                  }}
                >
                  {hoveredNode.type}
                </span>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '10px', marginBottom: '4px' }}>
                {hoveredNode.subtitle}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: hoveredNode.badgeColor, fontWeight: 600 }}>
                {hoveredNode.status}
              </div>
            </div>
          )}

          {/* Map Bottom Legend Overlay */}
          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              right: '14px',
              background: 'rgba(10, 16, 30, 0.85)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '6px',
              padding: '4px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ff1744' }} /> Threat Origin
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00ff88' }} /> Protected SOC Hub
            </span>
          </div>
        </div>
      </div>

      {/* ─── Bottom Live IoC & Intelligence Feed Ticker ─── */}
      <div
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(4, 7, 16, 0.95)',
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <span
          style={{
            color: 'var(--severity-critical)',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            flexShrink: 0,
          }}
        >
          <Radio size={12} style={{ animation: 'ping 1.5s infinite' }} /> THREAT FEED:
        </span>
        <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {latestFeed}
        </span>
      </div>
    </div>
  );
};

export default GlobalAttackMap;
