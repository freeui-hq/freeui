import { ShaderBackground } from "@/registry/freeui/ui/shader-background"

// Six ridges, from far to near. The nearer ones drift faster, and mist thins each toward its foot.
const RIDGES = `
vec3 paint(vec2 p) {
  vec3 color = u_colors[0];
  for (int i = 1; i <= 6; i++) {
    float near = float(i) / 6.0;
    vec2 at = vec2(p.x / 300.0 + u_time * near * 0.06, near * 9.0);
    float hills = noise(at) + 0.35 * noise(at * 2.7);
    float below = p.y - u_size.y * (0.45 + 0.42 * near) + 46.0 * hills;
    float mist = 0.5 * smoothstep(0.0, 110.0, below);
    vec3 ridge = mix(u_colors[0], u_colors[1], (0.08 + 0.9 * near * near) * (1.0 - mist));
    color = mix(color, ridge, smoothstep(-u_pixel, u_pixel, below));
  }
  return color;
}
`

export default function ShaderBackgroundDemo() {
  return (
    <ShaderBackground
      paint={RIDGES}
      colors={["var(--background)", "var(--primary)"]}
      fallback={{
        background: "linear-gradient(in srgb, var(--background) 35%, var(--primary) 130%)",
      }}
      className="min-h-[28rem] w-full max-w-4xl rounded-2xl border p-6 sm:p-10"
    >
      <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        See past the next launch
      </h3>
      <p className="text-foreground/85 mt-3 max-w-md text-pretty">
        Kite lines up the whole quarter, so the launch in front of you never hides the ones behind
        it.
      </p>
    </ShaderBackground>
  )
}
