import React, { useEffect, useRef } from "react";

const createParticle = (width, height) => ({
  x: Math.random() * width,
  y: Math.random() * height,
  radius: 0.8 + Math.random() * 2.4,
  speedX: -0.2 + Math.random() * 0.4,
  speedY: -0.15 + Math.random() * 0.3,
  alpha: 0.15 + Math.random() * 0.35
});

const ParticleField = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const particleCount = 60;
    let animationFrame = 0;
    let particles = [];

    const resize = () => {
      const { innerWidth, innerHeight, devicePixelRatio } = window;
      canvas.width = innerWidth * devicePixelRatio;
      canvas.height = innerHeight * devicePixelRatio;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      particles = Array.from({ length: particleCount }, () => createParticle(innerWidth, innerHeight));
    };

    const tick = () => {
      const { innerWidth, innerHeight } = window;
      context.clearRect(0, 0, innerWidth, innerHeight);

      particles.forEach((particle) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < -20) particle.x = innerWidth + 20;
        if (particle.x > innerWidth + 20) particle.x = -20;
        if (particle.y < -20) particle.y = innerHeight + 20;
        if (particle.y > innerHeight + 20) particle.y = -20;

        context.beginPath();
        context.fillStyle = `rgba(210, 187, 255, ${particle.alpha})`;
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });

      animationFrame = window.requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="particle-canvas" />
      <div className="mesh-gradient"></div>
    </>
  );
};

export default ParticleField;
