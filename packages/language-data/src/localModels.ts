// ADR-0095: the open language models a learner may download to run on the device (Settings → AI). Plain data: to add
// or drop a model, edit this list only. The data lives here (not in core) because it names the languages each model
// passed the owner's test in (golden rule 1). Every entry is checked by `localModels.test.ts`: licence Apache-2.0 or
// MIT, pinned revision, every file with its exact size and SHA-256 (from the Hugging Face file listing, LFS `oid`, or
// computed from the pinned file for small files).
//
// What was read on the model cards on 22 Dec 2026 (see also licence-ledger.csv):
//  - onnx-community/Qwen3.5-0.8B-ONNX card: front matter `license: apache-2.0`.
//  - onnx-community/Qwen3-1.7B-ONNX and onnx-community/Qwen3.5-2B-ONNX cards: NO licence line (they only name their
//    base model); the base model cards (Qwen/Qwen3-1.7B, Qwen/Qwen3.5-2B) say `license: apache-2.0`. `licenceFrom`
//    records which card the licence was read on.

export type LocalBackend = 'webgpu' | 'wasm';

export interface LocalModelFile {
  /** Path inside the repository. */
  path: string;
  /** Exact size in bytes. */
  bytes: number;
  sha256: string;
}

/** One way to run a model: the files for a runtime. A model may have a WebGPU build, a WebAssembly build, or both. */
export interface LocalModelBuild {
  backend: LocalBackend;
  /** Quantisation of the weights (transformers.js `dtype`). */
  dtype: 'q4f16' | 'q4';
  files: readonly LocalModelFile[];
}

export interface LocalModelNeeds {
  /** Rough working memory while the model runs, in MB (the weights plus the working state). */
  memoryMb: number;
  /** The graphics adapter must allow at least this big a single buffer (MB), for the WebGPU build. */
  gpuBufferMb: number;
}

export interface LocalModelEntry {
  id: string;
  /** Plain name shown to the learner. */
  name: string;
  vendor: string;
  /** Hugging Face repository the files are downloaded from, and the pinned commit. */
  repo: string;
  revision: string;
  licence: 'Apache-2.0' | 'MIT';
  /** The model card the licence was read on. */
  licenceFrom: { repo: string; note: string };
  /** Language ids (pack languages) the model passed the owner's tutor test in. */
  languages: readonly string[];
  /** Which one plain line the list shows (strengths and limits). */
  summary: 'best' | 'balanced' | 'smallest';
  /**
   * Owner switch (22 Dec 2026): may this model write corrections / writing feedback when there is no cloud key?
   * Default false everywhere: until the owner decides from the larger correction test, models only chat.
   */
  corrections: boolean;
  needs: LocalModelNeeds;
  builds: readonly LocalModelBuild[];
}

const MB = 1_000_000;
/** The WebAssembly runtime the app serves itself (the WebGPU bundle of onnxruntime-web uses its `asyncify` build: 28,747,738 bytes of WebAssembly + 53,457 bytes of loader). */
export const LOCAL_RUNTIME_BYTES = 28_801_195;
/** Extra free space asked for on top of the download (temporary copies while storing, browser overhead). */
export const LOCAL_STORAGE_SLACK_MB = 200;

const f = (path: string, bytes: number, sha256: string): LocalModelFile => ({ path, bytes, sha256 });

const QWEN35_TOKENIZER = f('tokenizer.json', 19_226_111, '89da80cc6689bef4d90cc1028249436975ffb0814618f1d93c65310e05801a9b');
const QWEN35_TOKCFG = f('tokenizer_config.json', 10_069, '5dcac2c1306b11d1e18ec4c024a174bded2ca3178ce87b0aa590711696407f3d');
const QWEN35_GENCFG = f('generation_config.json', 248, 'dc0cbe66543f310896469b7b1448af792f403293a1080baaf04d586c57b23e48');

export const LOCAL_MODELS: readonly LocalModelEntry[] = [
  {
    id: 'qwen3_5-2b',
    name: 'Qwen3.5 2B',
    vendor: 'Alibaba Qwen',
    repo: 'onnx-community/Qwen3.5-2B-ONNX',
    revision: '315216e893038beefcc6eba41ac168913dd0d879',
    licence: 'Apache-2.0',
    licenceFrom: { repo: 'Qwen/Qwen3.5-2B', note: 'ONNX card has no licence line; base model card: license: apache-2.0' },
    languages: ['es', 'fr', 'ja'],
    summary: 'best',
    corrections: false,
    needs: { memoryMb: 2800, gpuBufferMb: 600 },
    builds: [
      {
        backend: 'webgpu',
        dtype: 'q4f16',
        files: [
          f('config.json', 2_993, 'b028de63b0ed8b37107acaaf1475d40d6d4feb5721153674e7d1d0bdbfd0f258'),
          QWEN35_GENCFG,
          QWEN35_TOKCFG,
          QWEN35_TOKENIZER,
          f('onnx/decoder_model_merged_q4f16.onnx', 1_046_438, 'aff64289c18b527ee16963444be405d08e7211c4fdca6f3fe53d9d4586703bf7'),
          f('onnx/decoder_model_merged_q4f16.onnx_data', 1_089_777_664, 'e0d1375a8d30aa7db927ce05c60c4134345dca61150acdf05b9822bc06c7e54b'),
          f('onnx/embed_tokens_q4f16.onnx', 1_064, '802a072ff21f540eda7f343aa71dbb0354c8859caaf34f09b3bf8117725d7de8'),
          f('onnx/embed_tokens_q4f16.onnx_data', 294_010_880, '650aa8eb39b7404ca2c908d78243c82b6fd88321feeb8fca175745806c6b3a81'),
        ],
      },
    ],
  },
  {
    id: 'qwen3-1_7b',
    name: 'Qwen3 1.7B',
    vendor: 'Alibaba Qwen',
    repo: 'onnx-community/Qwen3-1.7B-ONNX',
    revision: '3231b522c6e703b2f9b3cd8ea27426a1289a02f2',
    licence: 'Apache-2.0',
    licenceFrom: { repo: 'Qwen/Qwen3-1.7B', note: 'ONNX card has no licence line; base model card: license: apache-2.0' },
    languages: ['es', 'fr', 'ja'],
    summary: 'balanced',
    corrections: false,
    needs: { memoryMb: 2600, gpuBufferMb: 700 },
    builds: [
      {
        backend: 'webgpu',
        dtype: 'q4f16',
        files: [
          f('config.json', 943, 'd443f9cfc878a105bd075083230394623e477574e47061784744534361214d00'),
          f('generation_config.json', 219, '9e9e031ae8bca36eefcdcdd0b35d83c61baa01e31d68d5f5a961c9ca1a4b95bf'),
          f('tokenizer_config.json', 10_369, '7c5194eecfd95a4dcbd6b4b502af785d2541fd65a388d1cae7ad43693c67b802'),
          f('tokenizer.json', 9_117_040, 'e7a95fce95bf5b0946d0ddb3f9d7caa030b7e850bbe92b0edb26bcf563e9f3d5'),
          f('onnx/model_q4f16.onnx', 1_426_069_098, 'fb85b44defdf43ace50c7a4937127e889b9f8a0483eb87a6c4151a815c5da3b5'),
        ],
      },
    ],
  },
  {
    id: 'qwen3_5-0_8b',
    name: 'Qwen3.5 0.8B',
    vendor: 'Alibaba Qwen',
    repo: 'onnx-community/Qwen3.5-0.8B-ONNX',
    revision: '8fe9dbe3fb39fe902e18df9be84b6a0ac77ae0f6',
    licence: 'Apache-2.0',
    licenceFrom: { repo: 'onnx-community/Qwen3.5-0.8B-ONNX', note: 'ONNX card front matter: license: apache-2.0' },
    languages: ['es', 'fr', 'ja'],
    summary: 'smallest',
    corrections: false,
    needs: { memoryMb: 1500, gpuBufferMb: 300 },
    builds: [
      {
        backend: 'webgpu',
        dtype: 'q4f16',
        files: [
          f('config.json', 2_849, '36fed6a902ccd06ef19a452bd5a0750bd88fe347d06ab75ef515615bac5b296d'),
          QWEN35_GENCFG,
          QWEN35_TOKCFG,
          QWEN35_TOKENIZER,
          f('onnx/decoder_model_merged_q4f16.onnx', 1_036_898, '34e17c8e2035919df86ab1f52b41999a1bd18ba96b49dba6ac8d340aae652006'),
          f('onnx/decoder_model_merged_q4f16.onnx_data', 436_662_272, '468cf83a51e81e27ffb4210268b1b09979e68dd128ad5fe347e5d08721cecc41'),
          f('onnx/embed_tokens_q4f16.onnx', 1_064, '8218531ac44ae9978d50647f1d907c53c308f758514b992504238c77843c254d'),
          f('onnx/embed_tokens_q4f16.onnx_data', 147_005_440, 'ec4a1f13ff942653b52000a7a0ec40504110d8be9a0ecab2da4d3063588ed563'),
        ],
      },
      {
        // for graphics chips without 16-bit shader maths (the 16-bit build above needs it): the same model with 32-bit activations
        backend: 'webgpu',
        dtype: 'q4',
        files: [
          f('config.json', 2_849, '36fed6a902ccd06ef19a452bd5a0750bd88fe347d06ab75ef515615bac5b296d'),
          QWEN35_GENCFG,
          QWEN35_TOKCFG,
          QWEN35_TOKENIZER,
          f('onnx/decoder_model_merged_q4.onnx', 876_359, 'cfb338c5112e11e2a123d6d03d8870cd800883ee333ec0a25289482b609a16f8'),
          f('onnx/decoder_model_merged_q4.onnx_data', 485_425_152, 'fb38200610a2206aa4c10f4c5f41c08107e2b0b44968166943b3937a1eb11f84'),
          f('onnx/embed_tokens_q4.onnx', 857, '8773dcf4858f855bfce13def4356ca17e0bc516a477154496b6ffb6dd6d084dc'),
          f('onnx/embed_tokens_q4.onnx_data', 162_897_920, '9210b1d26eb14136d3522584d17da14cc5f4b82b6f5607e6d80d59424a8cbe99'),
        ],
      },
    ],
  },
];

/** The only hosts a model download may contact (CSP `connect-src`, PRIVACY table). */
export const LOCAL_MODEL_HOSTS: readonly string[] = ['https://huggingface.co', 'https://us.aws.cdn.hf.co'];

export const buildBytes = (b: LocalModelBuild): number => b.files.reduce((t, x) => t + x.bytes, 0);
export const bytesToMb = (n: number): number => Math.round(n / MB);
export const modelUrl = (e: Pick<LocalModelEntry, 'repo' | 'revision'>, path: string): string => `https://huggingface.co/${e.repo}/resolve/${e.revision}/${path}`;
