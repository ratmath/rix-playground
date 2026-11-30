import {
  __chunks,
  encodeOutputJSON
} from "./chunk-mzfj4et8.js";
import {
  createRixRepl
} from "./chunk-bvddaytn.js";
import {
  replayTutorialSourcesAsync
} from "./chunk-5ywpssbc.js";
__chunks(import.meta.url,["ywyhv2b4","mzfj4et8","bvddaytn","5ywpssbc","qmz4wqgp","e3kt4w0p","bf234f2h","mg8dwkbg","t00dwawx","j3n4bxw3","2q0hzhye","8emk9yxy","3pasqzpk","c65g26t2","nt23qwkh","5w4wj893","5zy9vj6h","d5sw4bdv","e24afe9e","0z0ykj72","tgw27eg9","trb16qfs","7m566av4","99zmykgk","85h2406b","43kj7vem","00hahggr","hjpdfrwc","tppmq2h2","y5hqxkz0","rjtwqr0k","jhsjbanc","wavkh0np","krph4kqg","3qny96z0","q0t6nvbg","9xp6m604","bj5c2jrz","46q28g1z","x96478qt","e4ct7nvv","236k1veb","sywcxrg6","zd1zpm40","jd3f32ev","r4mdgpy0","eky9dg1a","99wa91nm","c2frg2b8","48tcs111","4saseq3h","zbx4p0p8","e064wt9f","m0ttyex1","5eqgz37x","e7vct5vq","f4s31n8j","14bmsspr","v2ks5y28","cgz8d1mx","c363d8dw","m3zt7v98","cbv3bcfv","g6zhzx8a","6kwdvxp1","gbd06bxx","jxr9v655","5vnmq6t1","n93rj5qd","kxwvm2pq","wcrzbxrd","wwvgrbrf"],[["./tutorial-worker.js",1,2,3],["./chunk-mzfj4et8.js"],["./chunk-bvddaytn.js",1],["./chunk-5ywpssbc.js"],["./chunk-qmz4wqgp.js",1,40],["./chunk-e3kt4w0p.js"],["./chunk-bf234f2h.js"],["./chunk-mg8dwkbg.js",41],["./chunk-t00dwawx.js"],["./chunk-j3n4bxw3.js",1,42,43,44,45],["./chunk-2q0hzhye.js"],["./chunk-8emk9yxy.js",1,46,47,48,49,50,51,52,44,53,54,55,56,45],["./chunk-3pasqzpk.js"],["./chunk-c65g26t2.js",1,57,58,44,45],["./chunk-nt23qwkh.js"],["./chunk-5w4wj893.js",1,43],["./chunk-5zy9vj6h.js"],["./chunk-d5sw4bdv.js",1,41,58,53,45],["./chunk-e24afe9e.js"],["./chunk-0z0ykj72.js",1,57,58,59,51,52,44],["./chunk-tgw27eg9.js"],["./chunk-trb16qfs.js",1,60,61,62,54,63,55,56,45],["./chunk-7m566av4.js",1,46,64,47,50,51,52,44,65,45],["./chunk-99zmykgk.js"],["./chunk-85h2406b.js",64,47,44,40,66,45],["./chunk-43kj7vem.js",1,48,67,49,68,53,61,62,54,55,56,45],["./chunk-00hahggr.js"],["./chunk-hjpdfrwc.js",1,67,49,44,62,56,45],["./chunk-tppmq2h2.js"],["./chunk-y5hqxkz0.js",1,42,43,52,44],["./chunk-rjtwqr0k.js",69],["./chunk-jhsjbanc.js",40,69,70,60,66,54,55,56,45],["./chunk-wavkh0np.js",1,59,50,51,52,44,65],["./chunk-krph4kqg.js"],["./chunk-3qny96z0.js",44,40],["./chunk-q0t6nvbg.js",1,71,65,68,53,61,62,54,63,55,56,45],["./chunk-9xp6m604.js"],["./chunk-bj5c2jrz.js",40,69,70,71,66,63,55,56,45],["./chunk-46q28g1z.js",70,40,66,69,45],["./chunk-x96478qt.js",68,53,61,62,54,63,55,56,45],["./chunk-e4ct7nvv.js",1],["./chunk-236k1veb.js",1],["./chunk-sywcxrg6.js",1,43,44,65],["./chunk-zd1zpm40.js",1],["./chunk-jd3f32ev.js",1,65],["./chunk-r4mdgpy0.js",1],["./chunk-eky9dg1a.js",1,47,50,44,65],["./chunk-99wa91nm.js",1,44],["./chunk-c2frg2b8.js",1,49,53],["./chunk-48tcs111.js",1,56,45],["./chunk-4saseq3h.js",1,51,52,44],["./chunk-zbx4p0p8.js",1,52,44],["./chunk-e064wt9f.js",1,44],["./chunk-m0ttyex1.js"],["./chunk-5eqgz37x.js",45],["./chunk-e7vct5vq.js",1,45],["./chunk-f4s31n8j.js",1,45],["./chunk-14bmsspr.js",1,58,44],["./chunk-v2ks5y28.js",1],["./chunk-cgz8d1mx.js",1,51,44],["./chunk-c363d8dw.js",1,56,45],["./chunk-m3zt7v98.js",62,56,45],["./chunk-cbv3bcfv.js",1,56,45],["./chunk-g6zhzx8a.js",45],["./chunk-6kwdvxp1.js",1,47,44,65,45],["./chunk-gbd06bxx.js"],["./chunk-jxr9v655.js",40],["./chunk-5vnmq6t1.js",49],["./chunk-n93rj5qd.js",53,62,45],["./chunk-kxwvm2pq.js"],["./chunk-wcrzbxrd.js",1,40,69,66,45],["./chunk-wwvgrbrf.js",1,65,63,55,56,45]],0);

// src/tutorial-worker.js
self.onmessage = async ({ data: sources }) => {
  try {
    const response = await replayTutorialSourcesAsync(sources, sources.length - 1, createRixRepl);
    if (!response) {
      self.postMessage({ response: null });
      return;
    }
    const { type, text, html, groups } = response;
    let valueJSON = null;
    if (html) {
      try {
        if (response.observe)
          throw new Error("Live output");
        valueJSON = encodeOutputJSON(response.value);
      } catch {
        self.postMessage({ localSessionRequired: true });
        return;
      }
    }
    self.postMessage({ response: { type, text, html, groups, valueJSON } });
  } catch (error) {
    self.postMessage({ response: { type: "error", text: error.message || String(error) } });
  }
};

//# debugId=8F0D508A6A65724B64756E2164756E21
//# sourceMappingURL=tutorial-worker.js.map
