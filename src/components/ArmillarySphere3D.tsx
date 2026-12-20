import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ArmillarySphere3DProps {
  motionPaused: boolean;
  prefersReducedMotion: boolean;
  onReady: () => void;
  onFallback: () => void;
  className?: string;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

/**
 * Gera textura procedural em canvas para graduações geométricas do bronze (zero signos astrológicos).
 */
function createGraduationCanvasTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#967B46';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Micro-textura escovada sutil do bronze envelhecido
    for (let y = 0; y < canvas.height; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(226, 206, 162, 0.14)' : 'rgba(46, 34, 16, 0.18)';
      ctx.fillRect(0, y, canvas.width, 1);
    }

    // Filetes de borda
    ctx.fillStyle = '#D5BC84';
    ctx.fillRect(0, 4, canvas.width, 2);
    ctx.fillRect(0, canvas.height - 6, canvas.width, 2);

    // Traços geométricos regulares de graduação (36 divisões)
    for (let i = 0; i < 72; i += 1) {
      const x = (i / 72) * canvas.width;
      const isMajor = i % 6 === 0;
      ctx.fillStyle = isMajor ? '#2F2310' : '#4E3B1D';
      const h = isMajor ? 24 : 12;
      ctx.fillRect(x, 8, isMajor ? 2.2 : 1.2, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Textura procedural suave para sombra radial de contato no piso.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(25, 46, 64, 0.42)');
    grad.addColorStop(0.55, 'rgba(37, 42, 45, 0.18)');
    grad.addColorStop(1, 'rgba(37, 42, 45, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Esfera Armilar 3D escultórica em bronze envelhecido via Three.js WebGL (aprimoramento progressivo).
 * - Modelo composto de 12 partes distintas em THREE.Group (pedestal calcário, colar de bronze,
 *   berço semicircular, anel meridiano graduado, horizonte, faixa eclíptica inclinada, coluros,
 *   anel interno rotativo lento, eixo polar, remates torneados, esfera central e sombra de contato).
 * - Usa RoomEnvironment + iluminação de 3 pontos coerente com o óculo celeste.
 * - Suspende renderização fora da tela (IntersectionObserver) e em aba inativa (visibilitychange).
 * - Respeita prefers-reduced-motion e botão de pausa; pacing seguro em software WebGL (afterDraw).
 * - Trata webglcontextlost com retorno imediato ao fallback SVG sem tela vazia.
 */
export function ArmillarySphere3D({
  motionPaused,
  prefersReducedMotion,
  onReady,
  onFallback,
  className = '',
}: ArmillarySphere3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(motionPaused || prefersReducedMotion);
  const onReadyRef = useRef(onReady);
  const onFallbackRef = useRef(onFallback);

  useEffect(() => {
    pausedRef.current = motionPaused || prefersReducedMotion;
  }, [motionPaused, prefersReducedMotion]);

  useEffect(() => {
    onReadyRef.current = onReady;
    onFallbackRef.current = onFallback;
  }, [onReady, onFallback]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const probe = detectSoftwareWebGL();
    if (!probe.supported) {
      onFallbackRef.current();
      return;
    }

    const isSoftwareGl = probe.isSoftwareGl;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onFallbackRef.current();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 280);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.setAttribute('data-testid', 'armillary-webgl-canvas');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Ambiente procedural PBR para reflexos metálicos realistas do bronze
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0.28, 1.55, 7.65);
    camera.lookAt(0, 1.42, 0);

    // Iluminação 3 pontos coerente com o observatório (§6):
    // 1. Luz fria celeste vinda do óculo acima
    const hemiLight = new THREE.HemisphereLight(0xd8e5f5, 0xd8cbb4, 0.82);
    scene.add(hemiLight);

    const oculusKeyLight = new THREE.DirectionalLight(0xe4f0ff, 1.85);
    oculusKeyLight.position.set(-1.6, 6.2, 3.4);
    if (!isSoftwareGl) {
      oculusKeyLight.castShadow = true;
      oculusKeyLight.shadow.mapSize.set(1024, 1024);
      oculusKeyLight.shadow.camera.left = -3;
      oculusKeyLight.shadow.camera.right = 3;
      oculusKeyLight.shadow.camera.top = 4;
      oculusKeyLight.shadow.camera.bottom = -1;
      oculusKeyLight.shadow.bias = -0.0005;
      oculusKeyLight.shadow.normalBias = 0.02;
    }
    scene.add(oculusKeyLight);

    // 2. Preenchimento quente refletido da galeria de mármore
    const marbleFillLight = new THREE.DirectionalLight(0xfae8c8, 0.95);
    marbleFillLight.position.set(-4.2, 1.8, 2.6);
    scene.add(marbleFillLight);

    // 3. Contraluz sutil em bronze claro recortando as bordas dos anéis
    const rimLight = new THREE.DirectionalLight(0xe0c894, 1.05);
    rimLight.position.set(4.0, 2.8, -3.5);
    scene.add(rimLight);

    // Materiais PBR calibrados em bronze arquitetônico envelhecido (sem brilho amarelo excessivo)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const graduationTex = createGraduationCanvasTexture(maxAniso);
    const contactShadowTex = createContactShadowTexture();

    const agedBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x8d723e,
      metalness: 0.84,
      roughness: 0.36,
      envMapIntensity: 0.92,
    });

    const burnishedBronzeMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead4,
      map: graduationTex,
      metalness: 0.86,
      roughness: 0.3,
      envMapIntensity: 1.0,
    });

    const darkPatinaBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x5d4924,
      metalness: 0.82,
      roughness: 0.44,
      envMapIntensity: 0.85,
    });

    const polishedCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xb09152,
      metalness: 0.9,
      roughness: 0.24,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    });

    const limestoneMat = new THREE.MeshStandardMaterial({
      color: 0x4b3b1e,
      metalness: 0.78,
      roughness: 0.48,
      envMapIntensity: 0.8,
    });

    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });

    // Grupo raiz ancorado exatamente sobre o plano superior do pedestal calcário da Rotunda (y = 0)
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, -0.52, 0);
    scene.add(rootGroup);

    const geometries: THREE.BufferGeometry[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };

    // 1. Sombra suave de contato apoiada diretamente sobre o topo do pedestal calcário da Rotunda
    const shadowPlane = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.18, 40)), contactShadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    rootGroup.add(shadowPlane);

    // 2. Plinto circular escalonado em bronze patinado (acoplamento direto ao pedestal calcário da arquitetura)
    const pedestalProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.76, 0.0),
      new THREE.Vector2(0.74, 0.09),
      new THREE.Vector2(0.64, 0.13),
      new THREE.Vector2(0.6, 0.2),
      new THREE.Vector2(0.46, 0.24),
      new THREE.Vector2(0.0, 0.24),
    ];
    const pedestalMesh = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(pedestalProfile, 48)),
      limestoneMat
    );
    pedestalMesh.receiveShadow = true;
    pedestalMesh.castShadow = true;
    rootGroup.add(pedestalMesh);

    // 3. Colar e haste torneada de bronze envelhecido
    const stemProfile = [
      new THREE.Vector2(0.0, 0.24),
      new THREE.Vector2(0.46, 0.24),
      new THREE.Vector2(0.42, 0.31),
      new THREE.Vector2(0.24, 0.4),
      new THREE.Vector2(0.18, 0.62),
      new THREE.Vector2(0.15, 0.78),
      new THREE.Vector2(0.23, 0.85),
      new THREE.Vector2(0.17, 0.92),
      new THREE.Vector2(0.0, 0.92),
    ];
    const stemMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(stemProfile, 36)), agedBronzeMat);
    stemMesh.castShadow = true;
    rootGroup.add(stemMesh);

    // Centro geométrico da esfera armilar
    const sphereCenterY = 2.38;
    const armillaryGroup = new THREE.Group();
    armillaryGroup.position.set(0, sphereCenterY, 0);
    armillaryGroup.rotation.y = -0.34;
    rootGroup.add(armillaryGroup);

    // 4. Berço semicircular de bronze sustentando o anel meridiano
    const cradleGeo = trackGeo(new THREE.TorusGeometry(1.52, 0.068, 16, 48, Math.PI * 0.94));
    const cradleMesh = new THREE.Mesh(cradleGeo, darkPatinaBronzeMat);
    cradleMesh.rotation.z = Math.PI + Math.PI * 0.03;
    cradleMesh.castShadow = true;
    armillaryGroup.add(cradleMesh);

    // 5. Anel meridiano externo espesso graduado
    const outerRadius = 1.42;
    const meridianMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(outerRadius, 0.072, 20, 72)),
      burnishedBronzeMat
    );
    meridianMesh.castShadow = true;
    armillaryGroup.add(meridianMesh);

    // Remate superior torneado
    const topFinial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.082, 20, 16)), polishedCoreMat);
    topFinial.position.set(0, outerRadius + 0.1, 0);
    armillaryGroup.add(topFinial);

    // 6. Anel do horizonte (plano equatorial de apoio)
    const horizonMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.36, 0.056, 16, 64)),
      agedBronzeMat
    );
    horizonMesh.rotation.x = Math.PI / 2;
    horizonMesh.castShadow = true;
    armillaryGroup.add(horizonMesh);

    // 7. Conjunto celeste inclinado a 23.5° (eixo, faixa eclíptica, coluros, anel interno)
    const tiltedAssembly = new THREE.Group();
    tiltedAssembly.rotation.z = THREE.MathUtils.degToRad(-23.5);
    armillaryGroup.add(tiltedAssembly);

    // Faixa eclíptica larga inclinada com graduações geométricas (sem signos astrológicos)
    const eclipticBand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.26, 1.26, 0.22, 64, 1, true)),
      burnishedBronzeMat
    );
    eclipticBand.material.side = THREE.DoubleSide;
    eclipticBand.rotation.x = THREE.MathUtils.degToRad(23.5);
    tiltedAssembly.add(eclipticBand);

    // Bordas biseladas da faixa eclíptica
    const eclipticRimGeo = trackGeo(new THREE.TorusGeometry(1.26, 0.022, 12, 64));
    const eclipticRimTop = new THREE.Mesh(eclipticRimGeo, agedBronzeMat);
    eclipticRimTop.rotation.x = Math.PI / 2 + THREE.MathUtils.degToRad(23.5);
    eclipticRimTop.position.set(0, 0.105 * Math.cos(THREE.MathUtils.degToRad(23.5)), 0.105 * Math.sin(THREE.MathUtils.degToRad(23.5)));
    tiltedAssembly.add(eclipticRimTop);

    const eclipticRimBot = new THREE.Mesh(eclipticRimGeo, agedBronzeMat);
    eclipticRimBot.rotation.x = Math.PI / 2 + THREE.MathUtils.degToRad(23.5);
    eclipticRimBot.position.set(0, -0.105 * Math.cos(THREE.MathUtils.degToRad(23.5)), -0.105 * Math.sin(THREE.MathUtils.degToRad(23.5)));
    tiltedAssembly.add(eclipticRimBot);

    // 8. Dois coluros ortogonais internos
    const colureGeo = trackGeo(new THREE.TorusGeometry(1.18, 0.036, 14, 56));
    const colureA = new THREE.Mesh(colureGeo, darkPatinaBronzeMat);
    colureA.rotation.y = Math.PI / 4;
    tiltedAssembly.add(colureA);

    const colureB = new THREE.Mesh(colureGeo, agedBronzeMat);
    colureB.rotation.y = -Math.PI / 4;
    tiltedAssembly.add(colureB);

    // 9. Anel interno com rotação muito lenta e contemplativa (§15)
    const rotatingInnerRing = new THREE.Group();
    const innerRingMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.94, 0.034, 14, 56)),
      polishedCoreMat
    );
    innerRingMesh.rotation.x = Math.PI / 2.6;
    rotatingInnerRing.add(innerRingMesh);

    const innerMeridianMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.76, 0.024, 12, 48)),
      agedBronzeMat
    );
    innerMeridianMesh.rotation.y = Math.PI / 3;
    rotatingInnerRing.add(innerMeridianMesh);
    tiltedAssembly.add(rotatingInnerRing);

    // 10. Eixo polar atravessando a esfera com pinos de remate
    const polarAxis = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 3.12, 16)),
      agedBronzeMat
    );
    tiltedAssembly.add(polarAxis);

    const poleCapGeo = trackGeo(new THREE.SphereGeometry(0.056, 16, 14));
    const northCap = new THREE.Mesh(poleCapGeo, polishedCoreMat);
    northCap.position.set(0, 1.56, 0);
    tiltedAssembly.add(northCap);

    const southCap = new THREE.Mesh(poleCapGeo, polishedCoreMat);
    southCap.position.set(0, -1.56, 0);
    tiltedAssembly.add(southCap);

    // 11. Pequena esfera central escultórica
    const coreSphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.24, 28, 22)),
      polishedCoreMat
    );
    coreSphere.castShadow = true;
    tiltedAssembly.add(coreSphere);

    // 12. Pinos geométricos de graduação no anel meridiano externo (InstancedMesh)
    const pinGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
    const pinCount = 24;
    const pinInstanced = new THREE.InstancedMesh(pinGeo, polishedCoreMat, pinCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pinCount; i += 1) {
      const a = (i / pinCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * (outerRadius + 0.068), Math.sin(a) * (outerRadius + 0.068), 0);
      dummy.updateMatrix();
      pinInstanced.setMatrixAt(i, dummy.matrix);
    }
    pinInstanced.instanceMatrix.needsUpdate = true;
    pinInstanced.computeBoundingSphere();
    armillaryGroup.add(pinInstanced);

    // Pré-aquecimento de shaders apenas em GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Controle de visibilidade, contexto perdido e ciclo de renderização
    let disposed = false;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let frameHandle = 0;
    let lastTimestamp = performance.now();
    let readySignaled = false;

    const cancelScheduled = () => {
      cancelAnimationFrame(frameHandle);
      window.clearTimeout(frameHandle);
      frameHandle = 0;
    };

    const renderSingleFrame = () => {
      if (disposed) return;
      renderer.render(scene, camera);
      if (!readySignaled) {
        readySignaled = true;
        onReadyRef.current();
      }
    };

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext();
      if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
        const gl2 = gl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl2.deleteSync(sync);
            return;
          }
          const state = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
          if (state === gl2.UNSIGNALED) {
            frameHandle = window.setTimeout(poll, 10);
          } else {
            if (sync) gl2.deleteSync(sync);
            frameHandle = window.setTimeout(cb, 110);
          }
        };
        frameHandle = window.setTimeout(poll, 10);
      } else {
        frameHandle = window.setTimeout(cb, 120);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      const shouldAnimate = !pausedRef.current && isInViewport && isTabVisible;
      if (shouldAnimate) {
        // Rotação muito lenta e contemplativa apenas do anel interno (§15)
        rotatingInnerRing.rotation.y += dt * 0.11;
      }

      renderSingleFrame();

      if (shouldAnimate) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameHandle = requestAnimationFrame(tick);
        }
      }
    };

    const resumeOrRenderStatic = () => {
      if (disposed) return;
      cancelScheduled();
      lastTimestamp = performance.now();
      tick();
    };

    // Observa visibilidade no viewport para suspender fora da tela (§17)
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewport = Boolean(entry?.isIntersecting);
        if (isInViewport && isTabVisible) {
          resumeOrRenderStatic();
        } else {
          cancelScheduled();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInViewport) {
        resumeOrRenderStatic();
      } else {
        cancelScheduled();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleResize = () => {
      if (disposed || !mountRef.current) return;
      const nextW = Math.max(mountRef.current.clientWidth, 200);
      const nextH = Math.max(mountRef.current.clientHeight, 200);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderSingleFrame();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Tratamento explícito de perda de contexto WebGL (§17)
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      cancelScheduled();
      onFallbackRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // Dispara primeiro quadro imediato
    resumeOrRenderStatic();

    // Observa mudanças no estado de pausa via intervalo leve de sincronização
    const syncPauseTimer = window.setInterval(() => {
      if (disposed) return;
      if (!pausedRef.current && isInViewport && isTabVisible && frameHandle === 0) {
        resumeOrRenderStatic();
      }
    }, 350);

    return () => {
      disposed = true;
      window.clearInterval(syncPauseTimer);
      cancelScheduled();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      for (const g of geometries) g.dispose();
      agedBronzeMat.dispose();
      burnishedBronzeMat.dispose();
      darkPatinaBronzeMat.dispose();
      polishedCoreMat.dispose();
      limestoneMat.dispose();
      contactShadowMat.dispose();
      graduationTex.dispose();
      contactShadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`h-full w-full ${className}`} />;
}
