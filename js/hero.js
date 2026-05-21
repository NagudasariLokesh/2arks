(function() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const particleCount = 1800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 24;
    positions[i+1] = (Math.random() - 0.5) * 14;
    positions[i+2] = (Math.random() - 0.5) * 10;

    const c = 0.3 + Math.random() * 0.7;
    colors[i] = 0.0;
    colors[i+1] = 0.6 + Math.random() * 0.4;
    colors[i+2] = 0.8 + Math.random() * 0.2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  const gridHelper = new THREE.GridHelper(20, 30, 0xf55219, 0xd94712);
  gridHelper.position.y = -4;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.08;
  scene.add(gridHelper);

  const lineMat = new THREE.LineBasicMaterial({
    color: 0xf55219,
    transparent: true,
    opacity: 0.04,
  });

  let lineSegments = null;
  let frameCount = 0;

  function buildConnections() {
    if (lineSegments) {
      scene.remove(lineSegments);
      lineSegments.geometry.dispose();
    }

    const pos = particles.geometry.attributes.position.array;
    const pairs = [];
    const maxDist = 2.0;

    for (let i = 0; i < particleCount; i++) {
      for (let j = i + 1; j < particleCount; j++) {
        const dx = pos[i*3] - pos[j*3];
        const dy = pos[i*3+1] - pos[j*3+1];
        const dz = pos[i*3+2] - pos[j*3+2];
        if (dx*dx + dy*dy + dz*dz < maxDist * maxDist) {
          pairs.push(pos[i*3], pos[i*3+1], pos[i*3+2], pos[j*3], pos[j*3+1], pos[j*3+2]);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pairs, 3));
    lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lineSegments);
  }
  buildConnections();

  camera.position.set(0, 0.8, 7);

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  let time = 0;
  let rebuildCounter = 0;

  function animate() {
    requestAnimationFrame(animate);
    time += 0.003;

    rebuildCounter++;
    if (rebuildCounter % 60 === 0) {
      buildConnections();
    }

    const pos = particles.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      pos[idx] += Math.sin(time * 0.5 + pos[idx+1] * 0.3) * 0.0003;
      pos[idx+1] += Math.cos(time * 0.4 + pos[idx] * 0.3) * 0.0003;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    particles.rotation.y = time * 0.04;
    particles.rotation.x = Math.sin(time * 0.015) * 0.015;

    camera.position.x += (mouseX * 0.4 - camera.position.x) * 0.015;
    camera.position.y += (mouseY * 0.2 + 0.8 - camera.position.y) * 0.015;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
