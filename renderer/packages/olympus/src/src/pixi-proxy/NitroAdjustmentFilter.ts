import { Filter, type FilterSystem, GlProgram, GpuProgram, type RenderSurface, type Texture } from 'pixi.js';

/**
 * The room is drawn at 1x inside this filter's texture and blitted to the canvas at the
 * renderer resolution. On a fractional resolution (a 125% Windows display) a nearest blit
 * alternates 1px and 2px wide texels and a linear blit blurs every edge. This samples
 * "sharp bilinear": nearest inside each texel, and a linear ramp exactly one output pixel
 * wide across texel edges, so pixel art stays crisp and every texel is the same width.
 * At an integer scale the ramp collapses and the result is a plain nearest copy.
 */
const SHARP_GL_FRAGMENT = `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec4 uInputPixel;
uniform vec4 uInputClamp;
uniform float uGamma;
uniform float uContrast;
uniform float uSaturation;
uniform float uBrightness;
uniform vec4 uColor;
uniform float uScale;

vec4 sampleClamped(vec2 coord)
{
    return texture(uTexture, clamp(coord, uInputClamp.xy, uInputClamp.zw));
}

vec4 sampleSharp(vec2 coord)
{
    vec2 texel = coord * uInputPixel.xy;
    vec2 base = floor(texel - 0.5) + 0.5;
    vec2 fraction = texel - base;
    vec2 sharp = clamp((fraction - 0.5) * uScale + 0.5, 0.0, 1.0);
    vec2 origin = base * uInputPixel.zw;

    vec4 s00 = sampleClamped(origin);
    vec4 s10 = sampleClamped(origin + vec2(uInputPixel.z, 0.0));
    vec4 s01 = sampleClamped(origin + vec2(0.0, uInputPixel.w));
    vec4 s11 = sampleClamped(origin + uInputPixel.zw);

    return mix(mix(s00, s10, sharp.x), mix(s01, s11, sharp.x), sharp.y);
}

void main()
{
    vec4 c = sampleSharp(vTextureCoord);

    if (c.a > 0.0) {
        c.rgb /= c.a;

        vec3 rgb = pow(c.rgb, vec3(1. / uGamma));
        rgb = mix(vec3(.5), mix(vec3(dot(vec3(.2125, .7154, .0721), rgb)), rgb, uSaturation), uContrast);
        rgb.r *= uColor.r;
        rgb.g *= uColor.g;
        rgb.b *= uColor.b;
        c.rgb = rgb * uBrightness;

        c.rgb *= c.a;
    }

    finalColor = c * uColor.a;
}
`;

const SHARP_GL_VERTEX = `
in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition( void )
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;

const SHARP_WGSL = `
struct GlobalFilterUniforms {
  uInputSize: vec4<f32>,
  uInputPixel: vec4<f32>,
  uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>,
  uGlobalFrame: vec4<f32>,
  uOutputTexture: vec4<f32>,
};

struct AdjustmentUniforms {
  uGamma: f32,
  uContrast: f32,
  uSaturation: f32,
  uBrightness: f32,
  uColor: vec4<f32>,
  uScale: f32,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> adjustmentUniforms : AdjustmentUniforms;

struct VSOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>
};

fn filterVertexPosition(aPosition: vec2<f32>) -> vec4<f32>
{
    var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;

    position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord(aPosition: vec2<f32>) -> vec2<f32>
{
    return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

@vertex
fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  return VSOutput(filterVertexPosition(aPosition), filterTextureCoord(aPosition));
}

fn sampleClamped(coord: vec2<f32>) -> vec4<f32>
{
    return textureSampleLevel(uTexture, uSampler, clamp(coord, gfu.uInputClamp.xy, gfu.uInputClamp.zw), 0.0);
}

fn sampleSharp(coord: vec2<f32>) -> vec4<f32>
{
    let texel = coord * gfu.uInputPixel.xy;
    let base = floor(texel - 0.5) + 0.5;
    let fraction = texel - base;
    let sharp = clamp((fraction - 0.5) * adjustmentUniforms.uScale + 0.5, vec2<f32>(0.0), vec2<f32>(1.0));
    let origin = base * gfu.uInputPixel.zw;

    let s00 = sampleClamped(origin);
    let s10 = sampleClamped(origin + vec2<f32>(gfu.uInputPixel.z, 0.0));
    let s01 = sampleClamped(origin + vec2<f32>(0.0, gfu.uInputPixel.w));
    let s11 = sampleClamped(origin + gfu.uInputPixel.zw);

    return mix(mix(s00, s10, sharp.x), mix(s01, s11, sharp.x), sharp.y);
}

@fragment
fn mainFragment(
  @location(0) uv: vec2<f32>,
  @builtin(position) position: vec4<f32>
) -> @location(0) vec4<f32> {
  var sample = sampleSharp(uv);
  let color = adjustmentUniforms.uColor;

  if (sample.a > 0.0)
  {
    sample = vec4<f32>(sample.rgb / sample.a, sample.a);
    var rgb: vec3<f32> = pow(sample.rgb, vec3<f32>(1. / adjustmentUniforms.uGamma));
    rgb = mix(vec3<f32>(.5), mix(vec3<f32>(dot(vec3<f32>(.2125, .7154, .0721), rgb)), rgb, adjustmentUniforms.uSaturation), adjustmentUniforms.uContrast);
    rgb.r *= color.r;
    rgb.g *= color.g;
    rgb.b *= color.b;
    sample = vec4<f32>(rgb.rgb * adjustmentUniforms.uBrightness, sample.a);
    sample = vec4<f32>(sample.rgb * sample.a, sample.a);
  }

  return sample * color.a;
}
`;

/** Output pixels per input texel: the width of the linear ramp is one output pixel. */
export const measureSharpScale = (outputResolution: number, inputResolution: number): number =>
    Math.max(1, (outputResolution || 1) / (inputResolution || 1));

export interface NitroAdjustmentFilterOptions
{
    gamma: number;
    contrast: number;
    saturation: number;
    brightness: number;
    red: number;
    green: number;
    blue: number;
    alpha: number;
}

const DEFAULT_OPTIONS: NitroAdjustmentFilterOptions = { gamma: 1, contrast: 1, saturation: 1, brightness: 1, red: 1, green: 1, blue: 1, alpha: 1 };

/** pixi-filters' AdjustmentFilter (same uniforms and accessors) with sharp-bilinear sampling. */
export class NitroAdjustmentFilter extends Filter
{
    public uniforms: {
        uGamma: number;
        uContrast: number;
        uSaturation: number;
        uBrightness: number;
        uColor: Float32Array;
        uScale: number;
    };

    constructor(options?: Partial<NitroAdjustmentFilterOptions>)
    {
        const settings = { ...DEFAULT_OPTIONS, ...options };

        super({
            gpuProgram: GpuProgram.from({
                vertex: { source: SHARP_WGSL, entryPoint: 'mainVertex' },
                fragment: { source: SHARP_WGSL, entryPoint: 'mainFragment' }
            }),
            glProgram: GlProgram.from({
                vertex: SHARP_GL_VERTEX,
                fragment: SHARP_GL_FRAGMENT,
                name: 'nitro-sharp-adjustment-filter'
            }),
            // The room is laid out in logical pixels; the sharp ramp is measured in device pixels.
            resolution: 1,
            resources: {
                adjustmentUniforms: {
                    uGamma: { value: settings.gamma, type: 'f32' },
                    uContrast: { value: settings.contrast, type: 'f32' },
                    uSaturation: { value: settings.saturation, type: 'f32' },
                    uBrightness: { value: settings.brightness, type: 'f32' },
                    uColor: { value: [ settings.red, settings.green, settings.blue, settings.alpha ], type: 'vec4<f32>' },
                    uScale: { value: 1, type: 'f32' }
                }
            }
        });

        this.uniforms = this.resources.adjustmentUniforms.uniforms;
    }

    public override apply(filterManager: FilterSystem, input: Texture, output: RenderSurface, clearMode: boolean): void
    {
        this.uniforms.uScale = measureSharpScale(filterManager.renderer.resolution, input.source.resolution);

        super.apply(filterManager, input, output, clearMode);
    }

    get gamma(): number { return this.uniforms.uGamma; }
    set gamma(value: number) { this.uniforms.uGamma = value; }

    get contrast(): number { return this.uniforms.uContrast; }
    set contrast(value: number) { this.uniforms.uContrast = value; }

    get saturation(): number { return this.uniforms.uSaturation; }
    set saturation(value: number) { this.uniforms.uSaturation = value; }

    get brightness(): number { return this.uniforms.uBrightness; }
    set brightness(value: number) { this.uniforms.uBrightness = value; }

    get red(): number { return this.uniforms.uColor[0]; }
    set red(value: number) { this.uniforms.uColor[0] = value; }

    get green(): number { return this.uniforms.uColor[1]; }
    set green(value: number) { this.uniforms.uColor[1] = value; }

    get blue(): number { return this.uniforms.uColor[2]; }
    set blue(value: number) { this.uniforms.uColor[2] = value; }

    get alpha(): number { return this.uniforms.uColor[3]; }
    set alpha(value: number) { this.uniforms.uColor[3] = value; }
}
