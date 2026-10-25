// @bun
// node_modules/zod/v4/core/core.js
var NEVER = Object.freeze({
  status: "aborted"
});
function $constructor(name, initializer, params) {
  function init(inst, def) {
    if (!inst._zod) {
      Object.defineProperty(inst, "_zod", {
        value: {
          def,
          constr: _,
          traits: new Set
        },
        enumerable: false
      });
    }
    if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    const proto = _.prototype;
    const keys = Object.keys(proto);
    for (let i = 0;i < keys.length; i++) {
      const k = keys[i];
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    var _a;
    const inst = params?.Parent ? new Definition : this;
    init(inst, def);
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    for (const fn of inst._zod.deferred) {
      fn();
    }
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $brand = Symbol("zod_brand");

class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
var globalConfig = {};
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}
function cached(getter) {
  const set = false;
  return {
    get value() {
      if (!set) {
        const value = getter();
        Object.defineProperty(this, "value", { value });
        return value;
      }
      throw new Error("cached value already set");
    }
  };
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
var EVALUATING = Symbol("evaluating");
function defineLazy(object, key, getter) {
  let value = undefined;
  Object.defineProperty(object, key, {
    get() {
      if (value === EVALUATING) {
        return;
      }
      if (value === undefined) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object, key, {
        value: v
      });
    },
    configurable: true
  });
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = cached(() => {
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  return o;
}
var propertyKeyTypes = new Set(["string", "number", "symbol"]);
var primitiveTypes = new Set(["string", "number", "bigint", "boolean", "symbol", "undefined"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
var NUMBER_FORMAT_RANGES = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
};
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function finalizeIssue(iss, ctx, config) {
  const full = { ...iss, path: iss.path ?? [] };
  if (!iss.message) {
    const message = unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
    full.message = message;
  }
  delete full.inst;
  delete full.continue;
  if (!ctx?.reportInput) {
    delete full.input;
  }
  return full;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}

// node_modules/zod/v4/core/errors.js
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  Object.defineProperty(inst, "_zod", {
    value: inst._zod,
    enumerable: false
  });
  Object.defineProperty(inst, "issues", {
    value: def,
    enumerable: false
  });
  inst.message = JSON.stringify(def, jsonStringifyReplacer, 2);
  Object.defineProperty(inst, "toString", {
    value: () => inst.message,
    enumerable: false
  });
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, { Parent: Error });
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      fieldErrors[sub.path[0]] = fieldErrors[sub.path[0]] || [];
      fieldErrors[sub.path[0]].push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues });
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues });
      } else if (issue.path.length === 0) {
        fieldErrors._errors.push(mapper(issue));
      } else {
        let curr = fieldErrors;
        let i = 0;
        while (i < issue.path.length) {
          const el = issue.path[i];
          const terminal = i === issue.path.length - 1;
          if (!terminal) {
            curr[el] = curr[el] || { _errors: [] };
          } else {
            curr[el] = curr[el] || { _errors: [] };
            curr[el]._errors.push(mapper(issue));
          }
          curr = curr[el];
          i++;
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// node_modules/zod/v4/core/parse.js
var _parse = (_Err) => (schema, value, _ctx, _params) => {
  const ctx = _ctx ? Object.assign(_ctx, { async: false }) : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  if (result.issues.length) {
    const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, _params?.callee);
    throw e;
  }
  return result.value;
};
var _parseAsync = (_Err) => async (schema, value, _ctx, params) => {
  const ctx = _ctx ? Object.assign(_ctx, { async: true }) : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  if (result.issues.length) {
    const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, params?.callee);
    throw e;
  }
  return result.value;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? {
    success: false,
    error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParse = /* @__PURE__ */ _safeParse($ZodRealError);
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? Object.assign(_ctx, { async: true }) : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? {
    success: false,
    error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParseAsync = /* @__PURE__ */ _safeParseAsync($ZodRealError);
var _encode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? Object.assign(_ctx, { direction: "backward" }) : { direction: "backward" };
  return _parse(_Err)(schema, value, ctx);
};
var _decode = (_Err) => (schema, value, _ctx) => {
  return _parse(_Err)(schema, value, _ctx);
};
var _encodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? Object.assign(_ctx, { direction: "backward" }) : { direction: "backward" };
  return _parseAsync(_Err)(schema, value, ctx);
};
var _decodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _parseAsync(_Err)(schema, value, _ctx);
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? Object.assign(_ctx, { direction: "backward" }) : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? Object.assign(_ctx, { direction: "backward" }) : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
    if (def.maximum < curr)
      inst._zod.bag.maximum = def.maximum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
    if (def.minimum > curr)
      inst._zod.bag.minimum = def.minimum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.minimum = def.length;
    bag.maximum = def.length;
    bag.length = def.length;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 3,
  patch: 6
};

// node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const checks = [...inst._zod.def.checks ?? []];
  if (inst._zod.traits.has("$ZodCheck")) {
    checks.unshift(inst);
  }
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
  defineLazy(inst, "~standard", () => ({
    validate: (value) => {
      try {
        const r = safeParse(inst, value);
        return r.success ? { value: r.data } : { issues: r.error?.issues };
      } catch (_) {
        return safeParseAsync(inst, value).then((r) => r.success ? { value: r.data } : { issues: r.error?.issues });
      }
    },
    vendor: "zod",
    version: 1
  }));
});
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = Array(input.length);
    const proms = [];
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.options.some((o) => o._zod.optin === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "optout", () => def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "values", () => {
    if (def.options.every((o) => o._zod.values)) {
      return new Set(def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazy(inst._zod, "pattern", () => {
    if (def.options.every((o) => o._zod.pattern)) {
      const patterns = def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const single = def.options.length === 1;
  const first = def.options[0]._zod.run;
  inst._zod.parse = (payload, ctx) => {
    if (single) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  for (const iss of left.issues) {
    if (iss.code === "unrecognized_keys") {
      unrecIssue ?? (unrecIssue = iss);
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).l = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  for (const iss of right.issues) {
    if (iss.code === "unrecognized_keys") {
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).r = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length && unrecIssue) {
    result.issues.push({ ...unrecIssue, keys: bothKeys });
  }
  if (aborted(result))
    return result;
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  inst._zod.pattern = new RegExp(`^(${values.filter((k) => propertyKeyTypes.has(typeof k)).map((o) => typeof o === "string" ? escapeRegex(o) : o.toString()).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(result, input) {
  if (result.issues.length && input === undefined) {
    return { issues: [], value: undefined };
  }
  return result;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.optout = "optional";
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, undefined]) : undefined;
  });
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (def.innerType._zod.optin === "optional") {
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise)
        return result.then((r) => handleOptionalResult(r, payload.value));
      return handleOptionalResult(result, payload.value);
    }
    if (payload.value === undefined) {
      return payload;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "pattern", () => def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => {
    const v = def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => {
        payload.value = result.value;
        if (result.issues.length) {
          payload.value = def.catchValue({
            ...payload,
            error: {
              issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
            },
            input: payload.value
          });
          payload.issues = [];
        }
        return payload;
      });
    }
    payload.value = result.value;
    if (result.issues.length) {
      payload.value = def.catchValue({
        ...payload,
        error: {
          issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
        },
        input: payload.value
      });
      payload.issues = [];
    }
    return payload;
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => def.in._zod.values);
  defineLazy(inst._zod, "optin", () => def.in._zod.optin);
  defineLazy(inst._zod, "optout", () => def.out._zod.optout);
  defineLazy(inst._zod, "propValues", () => def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.length) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "propValues", () => def.innerType._zod.propValues);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "optin", () => def.innerType?._zod?.optin);
  defineLazy(inst._zod, "optout", () => def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// node_modules/zod/v4/core/registries.js
var _a;
var $output = Symbol("ZodOutput");
var $input = Symbol("ZodInput");

class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  });
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// node_modules/zod/v4/core/to-json-schema.js
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    external: params?.external ?? undefined
  };
}
function process(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      process(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    Object.assign(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && result.schema._prefault)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${id}` };
    }
    if (entry[1] === root) {
      return { ref: "#" };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + defId };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
        continue;
      }
    }
  }
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        Object.assign(schema, refSchema);
      }
      Object.assign(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  for (const entry of [...ctx.seen.entries()].reverse()) {
    flattenRef(entry[0]);
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  Object.assign(result, root.def ?? root.schema);
  const defs = ctx.external?.defs ?? {};
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (seen.def && seen.defId) {
      defs[seen.defId] = seen.def;
    }
  }
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  process(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  process(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// node_modules/zod/v4/core/json-schema-processors.js
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var customProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Custom types cannot be represented in JSON Schema");
  }
};
var transformProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Transforms cannot be represented in JSON Schema");
  }
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = process(def.element, ctx, { ...params, path: [...params.path, "items"] });
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => process(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = process(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = process(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.default = JSON.parse(JSON.stringify(def.defaultValue));
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io === "input")
    json._prefault = JSON.parse(JSON.stringify(def.defaultValue));
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    throw new Error("Dynamic catch values are not supported in JSON Schema");
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const innerType = ctx.io === "input" ? def.in._zod.def.type === "transform" ? def.out : def.in : def.out;
  process(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
// node_modules/zod/v4/classic/errors.js
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  Object.defineProperties(inst, {
    format: {
      value: (mapper) => formatError(inst, mapper)
    },
    flatten: {
      value: (mapper) => flattenError(inst, mapper)
    },
    addIssue: {
      value: (issue) => {
        inst.issues.push(issue);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    addIssues: {
      value: (issues) => {
        inst.issues.push(...issues);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    isEmpty: {
      get() {
        return inst.issues.length === 0;
      }
    }
  });
};
var ZodError = $constructor("ZodError", initializer2);
var ZodRealError = $constructor("ZodError", initializer2, {
  Parent: Error
});

// node_modules/zod/v4/classic/parse.js
var parse3 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync2 = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse2 = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync2 = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// node_modules/zod/v4/classic/schemas.js
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  $ZodType.init(inst, def);
  Object.assign(inst["~standard"], {
    jsonSchema: {
      input: createStandardJSONSchemaMethod(inst, "input"),
      output: createStandardJSONSchemaMethod(inst, "output")
    }
  });
  inst.toJSONSchema = createToJSONSchemaMethod(inst, {});
  inst.def = def;
  inst.type = def.type;
  Object.defineProperty(inst, "_def", { value: def });
  inst.check = (...checks) => {
    return inst.clone(mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...checks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), {
      parent: true
    });
  };
  inst.with = inst.check;
  inst.clone = (def, params) => clone(inst, def, params);
  inst.brand = () => inst;
  inst.register = (reg, meta) => {
    reg.add(inst, meta);
    return inst;
  };
  inst.parse = (data, params) => parse3(inst, data, params, { callee: inst.parse });
  inst.safeParse = (data, params) => safeParse2(inst, data, params);
  inst.parseAsync = async (data, params) => parseAsync2(inst, data, params, { callee: inst.parseAsync });
  inst.safeParseAsync = async (data, params) => safeParseAsync2(inst, data, params);
  inst.spa = inst.safeParseAsync;
  inst.encode = (data, params) => encode(inst, data, params);
  inst.decode = (data, params) => decode(inst, data, params);
  inst.encodeAsync = async (data, params) => encodeAsync(inst, data, params);
  inst.decodeAsync = async (data, params) => decodeAsync(inst, data, params);
  inst.safeEncode = (data, params) => safeEncode(inst, data, params);
  inst.safeDecode = (data, params) => safeDecode(inst, data, params);
  inst.safeEncodeAsync = async (data, params) => safeEncodeAsync(inst, data, params);
  inst.safeDecodeAsync = async (data, params) => safeDecodeAsync(inst, data, params);
  inst.refine = (check, params) => inst.check(refine(check, params));
  inst.superRefine = (refinement) => inst.check(superRefine(refinement));
  inst.overwrite = (fn) => inst.check(_overwrite(fn));
  inst.optional = () => optional(inst);
  inst.exactOptional = () => exactOptional(inst);
  inst.nullable = () => nullable(inst);
  inst.nullish = () => optional(nullable(inst));
  inst.nonoptional = (params) => nonoptional(inst, params);
  inst.array = () => array(inst);
  inst.or = (arg) => union([inst, arg]);
  inst.and = (arg) => intersection(inst, arg);
  inst.transform = (tx) => pipe(inst, transform(tx));
  inst.default = (def) => _default(inst, def);
  inst.prefault = (def) => prefault(inst, def);
  inst.catch = (params) => _catch(inst, params);
  inst.pipe = (target) => pipe(inst, target);
  inst.readonly = () => readonly(inst);
  inst.describe = (description) => {
    const cl = inst.clone();
    globalRegistry.add(cl, { description });
    return cl;
  };
  Object.defineProperty(inst, "description", {
    get() {
      return globalRegistry.get(inst)?.description;
    },
    configurable: true
  });
  inst.meta = (...args) => {
    if (args.length === 0) {
      return globalRegistry.get(inst);
    }
    const cl = inst.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  };
  inst.isOptional = () => inst.safeParse(undefined).success;
  inst.isNullable = () => inst.safeParse(null).success;
  inst.apply = (fn) => fn(inst);
  return inst;
});
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
  inst.min = (minLength, params) => inst.check(_minLength(minLength, params));
  inst.nonempty = (params) => inst.check(_minLength(1, params));
  inst.max = (maxLength, params) => inst.check(_maxLength(maxLength, params));
  inst.length = (len, params) => inst.check(_length(len, params));
  inst.unwrap = () => inst.element;
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = Object.values(def.entries);
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : () => catchValue
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn) {
  return _superRefine(fn);
}
// src/assFile/alignment.ts
var Alignments;
((Alignments) => {
  Alignments[Alignments["DOWN_LEFT"] = 1] = "DOWN_LEFT";
  Alignments[Alignments["DOWN_CENTER"] = 2] = "DOWN_CENTER";
  Alignments[Alignments["DOWN_RIGHT"] = 3] = "DOWN_RIGHT";
  Alignments[Alignments["CENTER_LEFT"] = 4] = "CENTER_LEFT";
  Alignments[Alignments["CENTER_CENTER"] = 5] = "CENTER_CENTER";
  Alignments[Alignments["CENTER_RIGHT"] = 6] = "CENTER_RIGHT";
  Alignments[Alignments["UP_LEFT"] = 7] = "UP_LEFT";
  Alignments[Alignments["UP_CENTER"] = 8] = "UP_CENTER";
  Alignments[Alignments["UP_RIGHT"] = 9] = "UP_RIGHT";
})(Alignments ||= {});
var Alignment = _enum(Alignments);
// src/assFile/encoding.ts
var Encodings;
((Encodings) => {
  Encodings[Encodings["ANSI"] = 0] = "ANSI";
  Encodings[Encodings["DEFAULT"] = 1] = "DEFAULT";
  Encodings[Encodings["SYMBOL"] = 2] = "SYMBOL";
  Encodings[Encodings["MAC"] = 77] = "MAC";
  Encodings[Encodings["SHIFT_JIS"] = 128] = "SHIFT_JIS";
  Encodings[Encodings["HANGEUL"] = 129] = "HANGEUL";
  Encodings[Encodings["JOHAB"] = 130] = "JOHAB";
  Encodings[Encodings["GB2312"] = 134] = "GB2312";
  Encodings[Encodings["CHINESE_BIG5"] = 136] = "CHINESE_BIG5";
  Encodings[Encodings["GREEK"] = 161] = "GREEK";
  Encodings[Encodings["TURKISH"] = 162] = "TURKISH";
  Encodings[Encodings["VIETNAMESE"] = 163] = "VIETNAMESE";
  Encodings[Encodings["HEBREW"] = 177] = "HEBREW";
  Encodings[Encodings["ARAB"] = 178] = "ARAB";
  Encodings[Encodings["BALTIC"] = 186] = "BALTIC";
  Encodings[Encodings["RUSSIAN"] = 204] = "RUSSIAN";
  Encodings[Encodings["THAI"] = 222] = "THAI";
  Encodings[Encodings["EASTERN_EUROPE"] = 238] = "EASTERN_EUROPE";
  Encodings[Encodings["OEM"] = 255] = "OEM";
})(Encodings ||= {});
var Encoding = _enum(Encodings);

// src/assFile/format.ts
var defaultStylesFormat = "Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding";
var defaultEventsFormat = "Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text";
var entrySeparator = ": ";
var fieldAliases = {
  tertiarycolour: "outlinecolour"
};
var styleFieldDefaults = {
  name: "Default",
  fontname: "Arial",
  fontsize: "20",
  primarycolour: "&H00FFFFFF",
  secondarycolour: "&H000000FF",
  outlinecolour: "&H00000000",
  backcolour: "&H00000000",
  bold: "0",
  italic: "0",
  underline: "0",
  strikeout: "0",
  scalex: "100",
  scaley: "100",
  spacing: "0",
  angle: "0",
  borderstyle: "1",
  outline: "2",
  shadow: "2",
  alignment: "2",
  marginl: "10",
  marginr: "10",
  marginv: "10",
  alphalevel: "0",
  encoding: "1"
};
var eventFieldDefaults = {
  marked: "Marked=0",
  layer: "0",
  start: "0:00:00.00",
  end: "0:00:00.00",
  style: "Default",
  name: "",
  marginl: "0",
  marginr: "0",
  marginv: "0",
  effect: "",
  text: ""
};
function reorderStyleToDefaultFormat(text, fileFormat) {
  return reorderEntryFields(text, fileFormat, defaultStylesFormat, styleFieldDefaults);
}
function reorderStyleToFileFormat(text, fileFormat) {
  return reorderEntryFields(text, defaultStylesFormat, fileFormat, styleFieldDefaults) ?? text;
}
function reorderEventToDefaultFormat(text, fileFormat) {
  return reorderEntryFields(text, fileFormat, defaultEventsFormat, eventFieldDefaults);
}
function reorderEventToFileFormat(text, fileFormat) {
  return reorderEntryFields(text, defaultEventsFormat, fileFormat, eventFieldDefaults) ?? text;
}
function parseFormatFields(format) {
  return format.split(",").map(normalizeFieldName);
}
function normalizeFieldName(field) {
  const name = field.trim().toLowerCase();
  return fieldAliases[name] ?? name;
}
function reorderEntryFields(text, fromFormat, toFormat, fieldDefaults) {
  const fromFields = parseFormatFields(fromFormat);
  const toFields = parseFormatFields(toFormat);
  if (haveSameFields(fromFields, toFields)) {
    return text;
  }
  const separatorIndex = text.indexOf(entrySeparator);
  if (separatorIndex < 0) {
    return null;
  }
  const entryType = text.substring(0, separatorIndex);
  const values = splitFieldValues(text.substring(separatorIndex + entrySeparator.length), fromFields.length);
  if (values.length < fromFields.length) {
    return null;
  }
  const valueByField = new Map(fromFields.map((field, index) => [field, values[index] ?? ""]));
  const reorderedValues = toFields.map((field) => valueByField.get(field) ?? fieldDefaults[field] ?? "");
  return `${entryType}${entrySeparator}${reorderedValues.join(",")}`;
}
function haveSameFields(fromFields, toFields) {
  return fromFields.length === toFields.length && fromFields.every((field, index) => field === toFields[index]);
}
function splitFieldValues(text, fieldCount) {
  const values = text.split(",");
  if (values.length < fieldCount) {
    return values;
  }
  const lastFieldIndex = fieldCount - 1;
  return [...values.slice(0, lastFieldIndex), values.slice(lastFieldIndex).join(",")];
}

// src/assFile/sectionEvents.ts
function newSectionEvents() {
  return {
    format: defaultEventsFormat,
    lines: []
  };
}
function generateDefaultSectionEvents() {
  return {
    format: defaultEventsFormat,
    lines: [
      generateDefaultLine()
    ]
  };
}
function sectionEventsToString(info) {
  let s = "[Events]";
  s += `
Format: ${info.format}`;
  for (const line of info.lines) {
    s += `
${reorderEventToFileFormat(lineToString(line), info.format)}`;
  }
  return s;
}

// src/assFile/sectionExtraData.ts
function newSectionExtraData() {
  return {
    data: []
  };
}
function sectionExtraDataToString(info) {
  let s = "[Aegisub Extradata]";
  for (const datum of info.data) {
    s += `
Data: ${datum}`;
  }
  return s;
}

// src/assFile/attachedFont.ts
function AttachedFontToString(file) {
  let s = `fontname: ${file.name}`;
  for (const datum of file.data) {
    s += `
${datum}`;
  }
  return s;
}

// src/assFile/sectionFonts.ts
function newSectionFonts() {
  return {
    files: []
  };
}
function sectionFontsToString(info) {
  let s = `[Fonts]
`;
  let i = 0;
  for (const font of info.files) {
    if (i > 0) {
      s += `

`;
    }
    s += AttachedFontToString(font);
    i++;
  }
  s += `
`;
  return s;
}

// src/assFile/attachedGraphic.ts
function AttachedGraphicToString(file) {
  let s = `filename: ${file.name}`;
  for (const datum of file.data) {
    s += `
${datum}`;
  }
  return s;
}

// src/assFile/sectionGraphics.ts
function newSectionGraphics() {
  return {
    files: []
  };
}
function sectionGraphicsToString(info) {
  let s = `[Graphics]
`;
  let i = 0;
  for (const graphic of info.files) {
    if (i > 0) {
      s += `

`;
    }
    s += AttachedGraphicToString(graphic);
    i++;
  }
  return s;
}

// src/assFile/sectionProjectGarbage.ts
var ProjectGarbagePropertyAutomationScripts = "Automation Scripts";
var ProjectGarbagePropertyExportFilters = "Export Filters";
var ProjectGarbagePropertyExportEncoding = "Export Encoding";
var ProjectGarbagePropertyLastStyleStorage = "Last Style Storage";
var ProjectGarbagePropertyAudioFile = "Audio File";
var ProjectGarbagePropertyVideoFile = "Video File";
var ProjectGarbagePropertyTimecodesFile = "Timecodes File";
var ProjectGarbagePropertyKeyframesFile = "Keyframes File";
var ProjectGarbagePropertyVideoARMode = "Video AR Mode";
var ProjectGarbagePropertyVideoARValue = "Video AR Value";
var ProjectGarbagePropertyVideoZoomPercent = "Video Zoom Percent";
var ProjectGarbagePropertyScrollPosition = "Scroll Position";
var ProjectGarbagePropertyActiveLine = "Active Line";
var ProjectGarbagePropertyVideoPosition = "Video Position";
function newProjectGarbage() {
  return {
    comments: [],
    properties: new Map
  };
}
function sectionProjectGarbageToString(info) {
  let s = "[Aegisub Project Garbage]";
  for (const comment of info.comments) {
    s += `
; ${comment}`;
  }
  for (const [key, value] of info.properties) {
    s += `
${key}: ${value}`;
  }
  return s;
}

// src/assFile/sectionScriptInfo.ts
var ScriptInfoPropertyTitle = "Title";
var ScriptInfoPropertyScriptType = "ScriptType";
var ScriptInfoPropertyWrapStyle = "WrapStyle";
var ScriptInfoPropertyPlayResX = "PlayResX";
var ScriptInfoPropertyPlayResY = "PlayResY";
var ScriptInfoPropertyScaledBorderAndShadow = "ScaledBorderAndShadow";
var ScriptInfoPropertyYCbCrMatrix = "YCbCr Matrix";
var ScriptInfoPropertyOriginalScript = "Original Script";
var ScriptInfoPropertyOriginalTranslation = "Original Translation";
var ScriptInfoPropertyOriginalEditing = "Original Editing";
var ScriptInfoPropertyOriginalTiming = "Original Timing";
var ScriptInfoPropertySynchPoint = "Synch Point";
var ScriptInfoPropertyScriptUpdatedBy = "Script Updated By";
var ScriptInfoPropertyUpdateDetails = "Update Details";
function newScriptInfo() {
  return {
    comments: [],
    properties: new Map
  };
}
function generateDefaultSectionScriptInfo() {
  return {
    comments: [],
    properties: new Map([
      ["Title", "Default Aegisub file"],
      ["ScriptType", "v4.00+"],
      ["WrapStyle", "0"],
      ["ScaledBorderAndShadow", "yes"],
      ["YCbCr Matrix", "None"]
    ])
  };
}
function sectionScriptInfoToString(info) {
  let s = "[Script Info]";
  for (const comment of info.comments) {
    s += `
; ${comment}`;
  }
  for (const [key, value] of info.properties) {
    s += `
${key}: ${value}`;
  }
  return s;
}

// src/assFile/style.ts
function mergeColorWithAlpha(threeHexValuesBGR, oneHexValueAlpha) {
  let hexAlpha = "00";
  const decimalAlpha = hexToNumber(oneHexValueAlpha);
  if (!Number.isNaN(decimalAlpha)) {
    hexAlpha = oneHexValueAlpha;
  }
  let hexBlue = "00";
  let hexGreen = "00";
  let hexRed = "00";
  const colorPrefix = "&H";
  const color = parseColorBGR(colorPrefix + threeHexValuesBGR);
  if (color != null) {
    hexBlue = numberToHex(color.blue);
    hexGreen = numberToHex(color.green);
    hexRed = numberToHex(color.red);
  }
  const merged = `${colorPrefix}${hexAlpha}${hexBlue}${hexGreen}${hexRed}`;
  return merged;
}
function styleToString(style) {
  const mergedPrimaryColor = mergeColorWithAlpha(style.primaryColor, style.primaryAlpha);
  const mergedSecondaryColor = mergeColorWithAlpha(style.secondaryColor, style.secondaryAlpha);
  const mergedOutlineColor = mergeColorWithAlpha(style.outlineColor, style.outlineAlpha);
  const mergedBackColor = mergeColorWithAlpha(style.backColor, style.backAlpha);
  let s = `Style: ${style.name}`;
  s += `,${style.fontName}`;
  s += `,${style.fontSize}`;
  s += `,${mergedPrimaryColor}`;
  s += `,${mergedSecondaryColor}`;
  s += `,${mergedOutlineColor}`;
  s += `,${mergedBackColor}`;
  s += `,${style.bold}`;
  s += `,${style.italic}`;
  s += `,${style.underline}`;
  s += `,${style.strikeOut}`;
  s += `,${style.scaleX}`;
  s += `,${style.scaleY}`;
  s += `,${style.spacing}`;
  s += `,${style.angle}`;
  s += `,${style.borderStyle}`;
  s += `,${style.outline}`;
  s += `,${style.shadow}`;
  s += `,${style.alignment}`;
  s += `,${style.marginLeft}`;
  s += `,${style.marginRight}`;
  s += `,${style.marginVertical}`;
  s += `,${style.encoding}`;
  return s;
}

// src/assFile/sectionStyles.ts
function newSectionStyles() {
  return {
    format: defaultStylesFormat,
    styles: []
  };
}
function generateDefaultSectionStyles() {
  return {
    format: defaultStylesFormat,
    styles: [
      generateDefaultStyle()
    ]
  };
}
function sectionStylesToString(info) {
  let s = "[V4+ Styles]";
  s += `
Format: ${info.format}`;
  for (const style of info.styles) {
    s += `
${reorderStyleToFileFormat(styleToString(style), info.format)}`;
  }
  return s;
}
function generateDefaultStyle() {
  return {
    name: "Default",
    fontName: "Arial",
    fontSize: 20,
    primaryAlpha: "00",
    primaryColor: "0000FF",
    secondaryAlpha: "00",
    secondaryColor: "000000",
    outlineAlpha: "",
    outlineColor: "",
    backAlpha: "",
    backColor: "",
    bold: 0,
    italic: 0,
    underline: 0,
    strikeOut: 0,
    scaleX: 100,
    scaleY: 100,
    spacing: 0,
    angle: 0,
    borderStyle: 1,
    outline: 2,
    shadow: 2,
    alignment: 2 /* DOWN_CENTER */,
    marginLeft: 10,
    marginRight: 10,
    marginVertical: 10,
    encoding: 1 /* DEFAULT */
  };
}

// src/assFile/assFile.ts
var _scriptInfo = "[Script Info]";
var _projectGarbage = "[Aegisub Project Garbage]";
var _styles = "[V4+ Styles]";
var _stylesV4 = "[V4 Styles]";
var _graphics = "[Graphics]";
var _fonts = "[Fonts]";
var _events = "[Events]";
var _extraData = "[Aegisub Extradata]";
var _CommentStart = "; ";
var _DataStart = "Data: ";
var _FormatStart = "Format:";
var _StyleStart = "Style: ";
function ASSFileToString(file) {
  let s = "";
  s += sectionScriptInfoToString(file.scriptInfo);
  s += `

` + sectionProjectGarbageToString(file.aegisubProjectGarbage);
  s += `

` + sectionStylesToString(file.styles);
  s += `

` + sectionFontsToString(file.fonts);
  s += `

` + sectionGraphicsToString(file.graphics);
  s += `

` + sectionEventsToString(file.events);
  s += `

` + sectionExtraDataToString(file.extraData);
  s += `
`;
  return s;
}
function parseASSFile(text) {
  const { file, diagnostics } = tryParseASSFile(text);
  if (diagnostics.some((diagnostic) => diagnostic.severity === "error")) {
    return null;
  }
  return file;
}
function tryParseASSFile(text) {
  const diagnostics = [];
  const assFile = {
    scriptInfo: newScriptInfo(),
    aegisubProjectGarbage: newProjectGarbage(),
    styles: newSectionStyles(),
    fonts: newSectionFonts(),
    graphics: newSectionGraphics(),
    events: newSectionEvents(),
    extraData: newSectionExtraData()
  };
  const modeScriptInfo = "scriptInfo";
  const modeProjectGarbage = "projectGarbage";
  const modeStyles = "styles";
  const modeFonts = "fonts";
  const modeGraphics = "graphics";
  const modeEvents = "events";
  const modeExtraData = "extraData";
  const modeUnknownSection = "unknownSection";
  let mode = "";
  let lastAttachedFile = "";
  const linesToParse = text.split(`
`);
  for (const [index, lineToParse] of linesToParse.entries()) {
    const lineNumber = index + 1;
    const line = removeUtf8Boom(lineToParse);
    if (line.length === 0) {
      continue;
    }
    switch (line) {
      case _scriptInfo:
        mode = modeScriptInfo;
        continue;
      case _projectGarbage:
        mode = modeProjectGarbage;
        continue;
      case _styles:
      case _stylesV4:
        mode = modeStyles;
        continue;
      case _fonts:
        mode = modeFonts;
        continue;
      case _graphics:
        mode = modeGraphics;
        continue;
      case _events:
        mode = modeEvents;
        continue;
      case _extraData:
        mode = modeExtraData;
        continue;
    }
    if (isSectionHeader(line)) {
      mode = modeUnknownSection;
      diagnostics.push({
        lineNumber,
        severity: "warning",
        message: "unknown section",
        text: line
      });
      continue;
    }
    let err = "";
    switch (mode) {
      case modeScriptInfo:
        err = processScriptInfoLine(assFile, line);
        break;
      case modeProjectGarbage:
        err = processProjectGarbageLine(assFile, line);
        break;
      case modeStyles:
        err = processStylesLine(assFile, line);
        break;
      case modeFonts:
        lastAttachedFile = processFontsLine(assFile, line, lastAttachedFile);
        break;
      case modeGraphics:
        lastAttachedFile = processGraphicsLine(assFile, line, lastAttachedFile);
        break;
      case modeEvents:
        err = processEventsLine(assFile, line);
        break;
      case modeExtraData:
        processExtraDataLine(assFile, line);
        break;
      case modeUnknownSection:
        break;
      default:
        diagnostics.push({
          lineNumber,
          severity: "warning",
          message: "line outside a known section",
          text: line
        });
        break;
    }
    if (err.length > 0) {
      diagnostics.push({
        lineNumber,
        severity: "error",
        message: err,
        text: line
      });
    }
  }
  return {
    file: assFile,
    diagnostics
  };
}
function parseStyle(text) {
  const regexStyle = /Style: (?<name>[^,]*)\s*,\s*(?<fontName>[^,]*)\s*,\s*(?<fontSize>\d+(?:\.\d+)?)\s*,\s*&H(?<alpha1>[A-Fa-f0-9]{2})(?<color1>[A-Fa-f0-9]{6})\s*,\s*&H(?<alpha2>[A-Fa-f0-9]{2})(?<color2>[A-Fa-f0-9]{6})\s*,\s*&H(?<alpha3>[A-Fa-f0-9]{2})(?<color3>[A-Fa-f0-9]{6})\s*,\s*&H(?<alpha4>[A-Fa-f0-9]{2})(?<color4>[A-Fa-f0-9]{6})\s*,\s*(?<bold>0|-1)\s*,\s*(?<italic>0|-1)\s*,\s*(?<underline>0|-1)\s*,\s*(?<strikeout>0|-1)\s*,\s*(?<scaleX>\d+(?:\.\d+)?)\s*,\s*(?<scaleY>\d+(?:\.\d+)?)\s*,\s*(?<spacing>-?\d+(?:\.\d+)?)\s*,\s*(?<angle>-?\d+(?:\.\d+)?)\s*,\s*(?<borderStyle>\d+)\s*,\s*(?<outline>\d+(?:\.\d+)?)\s*,\s*(?<shadow>\d+(?:\.\d+)?)\s*,\s*(?<alignment>\d+)\s*,\s*(?<marginLeft>\d+)\s*,\s*(?<marginRight>\d+)\s*,\s*(?<marginVertical>\d+)\s*,\s*(?<encoding>\d+)/;
  if (!text.startsWith("Style: ")) {
    return [undefined, ""];
  }
  const match = text.match(regexStyle);
  if (!match || match.length === 0 || !match.groups) {
    return [undefined, `failed to parse style: not a style: ${text}`];
  }
  const alignmentParseResult = Alignment.safeParse(Number(match.groups.alignment));
  if (!alignmentParseResult.success) {
    return [undefined, `failed to parse style: invalid alignment: ${text}`];
  }
  const alignment = alignmentParseResult.data;
  const encodingParseResult = Encoding.safeParse(Number(match.groups.encoding));
  if (!encodingParseResult.success) {
    return [undefined, `failed to parse style: invalid encoding: ${match.groups.encoding}`];
  }
  const encoding = encodingParseResult.data;
  const style = {
    name: match.groups.name ?? "",
    fontName: match.groups.fontName ?? "",
    fontSize: Number(match.groups.fontSize ?? "0"),
    primaryAlpha: match.groups.alpha1 ?? "",
    primaryColor: match.groups.color1 ?? "",
    secondaryAlpha: match.groups.alpha2 ?? "",
    secondaryColor: match.groups.color2 ?? "",
    outlineAlpha: match.groups.alpha3 ?? "",
    outlineColor: match.groups.color3 ?? "",
    backAlpha: match.groups.alpha4 ?? "",
    backColor: match.groups.color4 ?? "",
    bold: Number(match.groups.bold),
    italic: Number(match.groups.italic),
    underline: Number(match.groups.underline),
    strikeOut: Number(match.groups.strikeout),
    scaleX: Number(match.groups.scaleX),
    scaleY: Number(match.groups.scaleY),
    spacing: Number(match.groups.spacing),
    angle: Number(match.groups.angle),
    borderStyle: Number(match.groups.borderStyle),
    outline: Number(match.groups.outline),
    shadow: Number(match.groups.shadow),
    alignment,
    marginLeft: Number(match.groups.marginLeft),
    marginRight: Number(match.groups.marginRight),
    marginVertical: Number(match.groups.marginVertical),
    encoding
  };
  return [style, ""];
}
function generateDefaultASSFile() {
  return {
    scriptInfo: generateDefaultSectionScriptInfo(),
    aegisubProjectGarbage: newProjectGarbage(),
    styles: generateDefaultSectionStyles(),
    fonts: newSectionFonts(),
    graphics: newSectionGraphics(),
    events: generateDefaultSectionEvents(),
    extraData: newSectionExtraData()
  };
}
function isSectionHeader(line) {
  return line.startsWith("[") && line.endsWith("]");
}
function removeUtf8Boom(s) {
  s = s.replaceAll("\uFEFF", "");
  s = s.replaceAll("\r", "");
  return s;
}
function parseKeyValue(text) {
  const regexLine = /(?<key>.+?):\s+(?<value>.*)\s*/;
  const kv = {
    key: "",
    value: ""
  };
  const match = text.match(regexLine);
  if (!match || match.length === 0) {
    return [kv, `not a key-value pair: ${text}`];
  }
  kv.key = match.groups?.key ?? "";
  kv.value = match.groups?.value ?? "";
  return [kv, ""];
}
function processScriptInfoLine(assFile, line) {
  if (line.startsWith(_CommentStart)) {
    const comment = line.substring(_CommentStart.length);
    assFile.scriptInfo.comments.push(comment);
    return "";
  }
  const [kv, errorParseKeyValue] = parseKeyValue(line);
  if (errorParseKeyValue.length > 0) {
    return `failed to parse script info line: ${errorParseKeyValue}`;
  }
  assFile.scriptInfo.properties.set(kv.key, kv.value);
  return "";
}
function processProjectGarbageLine(assFile, line) {
  if (line.startsWith(_CommentStart)) {
    const comment = line.substring(_CommentStart.length);
    assFile.aegisubProjectGarbage.comments.push(comment);
    return "";
  }
  const [kv, errorParseKeyValue] = parseKeyValue(line);
  if (errorParseKeyValue.length > 0) {
    return `failed to parse project garbage line: ${errorParseKeyValue}`;
  }
  assFile.aegisubProjectGarbage.properties.set(kv.key, kv.value);
  return "";
}
function parseFormatLine(line) {
  if (!line.startsWith(_FormatStart)) {
    return null;
  }
  return line.substring(_FormatStart.length).trim();
}
function processStylesLine(assFile, line) {
  const format = parseFormatLine(line);
  if (format != null) {
    assFile.styles.format = format;
    return "";
  }
  if (!line.startsWith(_StyleStart)) {
    return "";
  }
  const styleText = reorderStyleToDefaultFormat(line, assFile.styles.format);
  if (styleText == null) {
    return `failed to parse style: fewer values than the format line: ${line}`;
  }
  const [style, error] = parseStyle(styleText);
  if (error === "" && style != null) {
    assFile.styles.styles.push(style);
  }
  return error;
}
function processFontsLine(assFile, line, currentAttachedFile) {
  const [kv, errorParseKeyValue] = parseKeyValue(line);
  if (errorParseKeyValue.length === 0 && kv.key == "fontname") {
    const fileName = kv.value;
    const attachedFile = {
      name: fileName,
      data: []
    };
    assFile.fonts.files.push(attachedFile);
    return fileName;
  }
  const attachedFile = assFile.fonts.files.findLast((x) => x.name == currentAttachedFile);
  if (attachedFile == null) {
    return "";
  }
  attachedFile.data.push(line);
  return currentAttachedFile;
}
function processGraphicsLine(assFile, line, currentAttachedFile) {
  const [kv, errorParseKeyValue] = parseKeyValue(line);
  if (errorParseKeyValue.length === 0 && kv.key == "filename") {
    const fileName = kv.value;
    const attachedFile = {
      name: fileName,
      data: []
    };
    assFile.graphics.files.push(attachedFile);
    return fileName;
  }
  const attachedFile = assFile.graphics.files.findLast((x) => x.name == currentAttachedFile);
  if (attachedFile == null) {
    return "";
  }
  attachedFile.data.push(line);
  return currentAttachedFile;
}
function processEventsLine(assFile, text) {
  const format = parseFormatLine(text);
  if (format != null) {
    assFile.events.format = format;
    return "";
  }
  const eventText = reorderEventToDefaultFormat(text, assFile.events.format);
  const line = eventText == null ? null : parseLine(eventText);
  if (line == null) {
    return `not a event (dialogue / comment): ${text}`;
  }
  assFile.events.lines.push(line);
  return "";
}
function processExtraDataLine(assFile, line) {
  if (!line.startsWith(_DataStart)) {
    return;
  }
  const datum = line.substring(_DataStart.length);
  assFile.extraData.data.push(datum);
}
// node_modules/magic-regexp/dist/flags-BP1_fHjc.mjs
var NO_WRAP_RE = /^(?:\(.*\)|\\?.)$/;
function wrap(s) {
  const v = s.toString();
  return NO_WRAP_RE.test(v) ? v : `(?:${v})`;
}
var GROUPED_AS_REPLACE_RE = /^(?:\(\?:(.+)\)|(.+))$/;
var GROUPED_REPLACE_RE = /^(?:\(\?:(.+)\)([?+*]|\{[\d,]+\})?|(.+))$/;
function createInput(s) {
  const groupedAsFn = (key) => createInput(`(?<${key}>${`${s}`.replace(GROUPED_AS_REPLACE_RE, "$1$2")})`);
  return {
    toString: () => s.toString(),
    and: Object.assign((...inputs) => createInput(`${s}${exactly(...inputs)}`), { referenceTo: (groupName) => createInput(`${s}\\k<${groupName}>`) }),
    or: (...inputs) => createInput(`(?:${s}|${inputs.map((v) => exactly(v)).join("|")})`),
    after: (...input) => createInput(`(?<=${exactly(...input)})${s}`),
    before: (...input) => createInput(`${s}(?=${exactly(...input)})`),
    notAfter: (...input) => createInput(`(?<!${exactly(...input)})${s}`),
    notBefore: (...input) => createInput(`${s}(?!${exactly(...input)})`),
    times: Object.assign((number) => createInput(`${wrap(s)}{${number}}`), {
      any: () => createInput(`${wrap(s)}*`),
      atLeast: (min) => createInput(`${wrap(s)}{${min},}`),
      atMost: (max) => createInput(`${wrap(s)}{0,${max}}`),
      between: (min, max) => createInput(`${wrap(s)}{${min},${max}}`)
    }),
    optionally: () => createInput(`${wrap(s)}?`),
    as: groupedAsFn,
    groupedAs: groupedAsFn,
    grouped: () => createInput(`${s}`.replace(GROUPED_REPLACE_RE, "($1$3)$2")),
    at: {
      lineStart: () => createInput(`^${s}`),
      lineEnd: () => createInput(`${s}$`)
    }
  };
}
var ESCAPE_REPLACE_RE = /[.*+?^${}()|[\]\\/]/g;
function createCharInput(raw) {
  const input = createInput(`[${raw}]`);
  const from = (charFrom, charTo) => createCharInput(`${raw}${escapeCharInput(charFrom)}-${escapeCharInput(charTo)}`);
  const orChar = Object.assign((chars) => createCharInput(`${raw}${escapeCharInput(chars)}`), { from });
  return Object.assign(input, {
    orChar,
    from
  });
}
function escapeCharInput(raw) {
  return raw.replace(/[-\\^\]]/g, "\\$&");
}
var charIn = Object.assign((chars) => {
  return createCharInput(escapeCharInput(chars));
}, createCharInput(""));
var charNotIn = Object.assign((chars) => {
  return createCharInput(`^${escapeCharInput(chars)}`);
}, createCharInput("^"));
function anyOf(...inputs) {
  return createInput(`(?:${inputs.map((a) => exactly(a)).join("|")})`);
}
var char = createInput(".");
var word = createInput("\\b\\w+\\b");
var wordChar = createInput("\\w");
var wordBoundary = createInput("\\b");
var digit = createInput("\\d");
var whitespace = createInput("\\s");
var letter = Object.assign(createInput("[a-zA-Z]"), {
  lowercase: createInput("[a-z]"),
  uppercase: createInput("[A-Z]")
});
var tab = createInput("\\t");
var linefeed = createInput("\\n");
var carriageReturn = createInput("\\r");
var not = {
  word: createInput("\\W+"),
  wordChar: createInput("\\W"),
  wordBoundary: createInput("\\B"),
  digit: createInput("\\D"),
  whitespace: createInput("\\S"),
  letter: Object.assign(createInput("[^a-zA-Z]"), {
    lowercase: createInput("[^a-z]"),
    uppercase: createInput("[^A-Z]")
  }),
  tab: createInput("[^\\t]"),
  linefeed: createInput("[^\\n]"),
  carriageReturn: createInput("[^\\r]")
};
function exactly(...inputs) {
  return createInput(inputs.map((input) => typeof input === "string" ? input.replace(ESCAPE_REPLACE_RE, "\\$&") : input).join(""));
}
function oneOrMore(...inputs) {
  return createInput(`${wrap(exactly(...inputs))}+`);
}

// node_modules/magic-regexp/dist/index.mjs
var createRegExp = (...inputs) => {
  const flags = inputs.length > 1 && (Array.isArray(inputs[inputs.length - 1]) || inputs[inputs.length - 1] instanceof Set) ? inputs.pop() : undefined;
  return new RegExp(exactly(...inputs).toString(), [...flags || ""].join(""));
};

// src/regex.ts
var regexContent = /(?<fx>{[^{]*})|(?<txt>{*[^{]*)/g;
var regexText = /^[^\\]+/g;
var regexRomaji = /(?<sil>(?:sha|shi|shu|she|sho|cha|chi|chu|che|cho|tsu|kya|kyi|kyu|kye|kyo|gya|gyi|gyu|gye|gyo|sya|syu|syi|sye|syo|zya|zyu|zyi|zye|zyo|jya|jyu|jyi|jye|jyo|tya|tyi|tyu|tye|tyo|dya|dyi|dyu|dye|dyo|nya|nyi|nyu|nye|nyo|hya|hyi|hyu|hye|hyo|fya|fyi|fyu|fye|fyo|dzu|bya|byi|byu|bye|byo|pya|pyi|pyu|pye|pyo|mya|myi|myu|mye|myo|rya|ryi|ryu|rye|ryo|vya|vyi|vyu|vye|vyo|ka|ki|ku|ke|ko|ga|gi|gu|ge|go|sa|su|si|se|so|za|zu|zi|ze|zo|ja|ju|ji|je|jo|ta|ti|tu|te|to|da|di|du|de|do|na|ni|nu|ne|no|ha|hi|hu|he|ho|fa|fi|fu|fe|fo|ba|bi|bu|be|bo|pa|pi|pu|pe|po|ma|mi|mu|me|mo|ya|yi|yu|ye|yo|ra|ri|ru|re|ro|wa|wo|va|vi|vu|ve|vo|a|i|u|e|o|n|t)[^a-zA-Z\d\s:]*\s?)/g;
var reTime = oneOrMore(digit).and(exactly(":")).and(digit.times(2)).and(exactly(":")).and(digit.times(2)).and(exactly(".")).and(digit.times(2));
var reTimeParts = oneOrMore(digit).groupedAs("h").and(exactly(":")).and(digit.times.between(1, 2).groupedAs("m")).and(exactly(":")).and(digit.times.between(1, 2).and(exactly(".").and(digit.times.between(1, 2)).optionally()).groupedAs("s"));
var regexTimeParts = createRegExp(reTimeParts);
var reExponentNumber = exactly("-").optionally().groupedAs("sign").at.lineStart().and(digit.groupedAs("lead")).and(exactly(".").and(oneOrMore(digit).groupedAs("rest")).optionally()).and(exactly("e")).and(charIn("+-").and(oneOrMore(digit)).groupedAs("exponent").at.lineEnd());
var regexExponentNumber = createRegExp(reExponentNumber);
var reLine = anyOf("Dialogue", "Comment").groupedAs("type").at.lineStart().and(exactly(": ")).and(oneOrMore(digit).optionally().groupedAs("layer")).and(exactly(",")).and(reTime.optionally().groupedAs("start")).and(exactly(",")).and(reTime.optionally().groupedAs("end")).and(exactly(",")).and(oneOrMore(charNotIn(",").optionally()).groupedAs("style")).and(exactly(",")).and(oneOrMore(charNotIn(",")).optionally().groupedAs("actor")).and(exactly(",")).and(oneOrMore(digit).optionally().groupedAs("marginLeft")).and(exactly(",")).and(oneOrMore(digit).optionally().groupedAs("marginRight")).and(exactly(",")).and(oneOrMore(digit).optionally().groupedAs("marginVertical")).and(exactly(",")).and(oneOrMore(charNotIn(",")).optionally().groupedAs("effect")).and(exactly(",")).and(oneOrMore(char).optionally().groupedAs("content"));
var regexLine = createRegExp(reLine);
var reInt = exactly("-").optionally().and(oneOrMore(digit));
var reFloat = reInt.and(exactly(".").and(oneOrMore(digit)).optionally());
var reA = exactly("\\").and("a").and(reFloat.groupedAs("a_value"));
var regexA = createRegExp(reA.at.lineStart());
var reHexDigit = charIn("0123456789abcdefABCDEF");
var reColorHexDigits = reHexDigit.times.between(1, 6);
var reColorBGR = exactly("&H").and(reColorHexDigits.groupedAs("color_bgr").notBefore(reHexDigit)).and(exactly("&").optionally());
var reColor = exactly("\\c&H").and(reColorHexDigits.groupedAs("color_hex").notBefore(reHexDigit)).and(exactly("&").optionally());
var reColor1 = exactly("\\1c&H").and(reColorHexDigits.groupedAs("color1_hex").notBefore(reHexDigit)).and(exactly("&").optionally());
var reColor2 = exactly("\\2c&H").and(reColorHexDigits.groupedAs("color2_hex").notBefore(reHexDigit)).and(exactly("&").optionally());
var reColor3 = exactly("\\3c&H").and(reColorHexDigits.groupedAs("color3_hex").notBefore(reHexDigit)).and(exactly("&").optionally());
var reColor4 = exactly("\\4c&H").and(reColorHexDigits.groupedAs("color4_hex").notBefore(reHexDigit)).and(exactly("&").optionally());
var regexColorBGR = createRegExp(reColorBGR);
var regexColor = createRegExp(reColor.at.lineStart());
var regexColor1 = createRegExp(reColor1.at.lineStart());
var regexColor2 = createRegExp(reColor2.at.lineStart());
var regexColor3 = createRegExp(reColor3.at.lineStart());
var regexColor4 = createRegExp(reColor4.at.lineStart());
var reAlpha = exactly("\\").and("alpha").and(oneOrMore(charNotIn("\\")).groupedAs("alpha_value"));
var regexAlpha = createRegExp(reAlpha.at.lineStart());
var reAlpha1 = exactly("\\").and("1a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha1_value"));
var regexAlpha1 = createRegExp(reAlpha1.at.lineStart());
var reAlpha2 = exactly("\\").and("2a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha2_value"));
var regexAlpha2 = createRegExp(reAlpha2.at.lineStart());
var reAlpha3 = exactly("\\").and("3a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha3_value"));
var regexAlpha3 = createRegExp(reAlpha3.at.lineStart());
var reAlpha4 = exactly("\\").and("4a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha4_value"));
var regexAlpha4 = createRegExp(reAlpha4.at.lineStart());
var reKLowerCase = exactly("\\").and("k").and(reFloat.groupedAs("k_lower_case_value"));
var regexKLowerCase = createRegExp(reKLowerCase.at.lineStart());
var reKUpperCase = exactly("\\").and("K").and(reFloat.groupedAs("k_upper_case_value"));
var regexKUpperCase = createRegExp(reKUpperCase.at.lineStart());
var reKf = exactly("\\").and("kf").and(reFloat.groupedAs("kf_value"));
var regexKf = createRegExp(reKf.at.lineStart());
var reKo = exactly("\\").and("ko").and(reFloat.groupedAs("ko_value"));
var regexKo = createRegExp(reKo.at.lineStart());
var reQ = exactly("\\").and("q").and(reFloat.groupedAs("q_value"));
var regexQ = createRegExp(reQ.at.lineStart());
var reS = exactly("\\").and("s").and(reFloat.groupedAs("s_value"));
var regexS = createRegExp(reS.at.lineStart());
var reU = exactly("\\").and("u").and(reFloat.groupedAs("u_value"));
var regexU = createRegExp(reU.at.lineStart());
var reR = exactly("\\").and("r").and(oneOrMore(charNotIn("\\")).optionally().groupedAs("r_value"));
var regexR = createRegExp(reR.at.lineStart());
var reFe = exactly("\\").and("fe").and(reFloat.groupedAs("fe_value"));
var regexFe = createRegExp(reFe.at.lineStart());
var reFn = exactly("\\").and("fn").and(oneOrMore(charNotIn("\\")).groupedAs("fn_value"));
var regexFn = createRegExp(reFn.at.lineStart());
var reP = exactly("\\").and("p").and(reFloat.groupedAs("p_value"));
var regexP = createRegExp(reP.at.lineStart());
var rePbo = exactly("\\").and("pbo").and(reFloat.groupedAs("pbo_value"));
var regexPbo = createRegExp(rePbo.at.lineStart());
var reAn = exactly("\\").and("an").and(reFloat.groupedAs("an_value"));
var regexAn = createRegExp(reAn.at.lineStart());
var reB = exactly("\\").and("b").and(reFloat.groupedAs("b_value"));
var regexB = createRegExp(reB.at.lineStart());
var reBe = exactly("\\").and("be").and(reFloat.groupedAs("be_value"));
var regexBe = createRegExp(reBe.at.lineStart());
var reBlur = exactly("\\").and("blur").and(reFloat.groupedAs("blur_value"));
var regexBlur = createRegExp(reBlur.at.lineStart());
var reBord = exactly("\\").and("bord").and(reFloat.groupedAs("bord_value"));
var regexBord = createRegExp(reBord.at.lineStart());
var reXbord = exactly("\\").and("xbord").and(reFloat.groupedAs("xbord_value"));
var regexXbord = createRegExp(reXbord.at.lineStart());
var reYbord = exactly("\\").and("ybord").and(reFloat.groupedAs("ybord_value"));
var regexYbord = createRegExp(reYbord.at.lineStart());
var reShad = exactly("\\").and("shad").and(reFloat.groupedAs("shad_value"));
var regexShad = createRegExp(reShad.at.lineStart());
var reXshad = exactly("\\").and("xshad").and(reFloat.groupedAs("xshad_value"));
var regexXshad = createRegExp(reXshad.at.lineStart());
var reYshad = exactly("\\").and("yshad").and(reFloat.groupedAs("yshad_value"));
var regexYshad = createRegExp(reYshad.at.lineStart());
var reFax = exactly("\\").and("fax").and(reFloat.groupedAs("fax_value"));
var regexFax = createRegExp(reFax.at.lineStart());
var reFay = exactly("\\").and("fay").and(reFloat.groupedAs("fay_value"));
var regexFay = createRegExp(reFay.at.lineStart());
var reFscx = exactly("\\").and("fscx").and(reFloat.groupedAs("fscx_value"));
var regexFscx = createRegExp(reFscx.at.lineStart());
var reFscy = exactly("\\").and("fscy").and(reFloat.groupedAs("fscy_value"));
var regexFscy = createRegExp(reFscy.at.lineStart());
var reFsp = exactly("\\").and("fsp").and(reFloat.groupedAs("fsp_value"));
var regexFsp = createRegExp(reFsp.at.lineStart());
var reFr = exactly("\\").and("fr").and(reFloat.groupedAs("fr_value"));
var regexFr = createRegExp(reFr.at.lineStart());
var reFrx = exactly("\\").and("frx").and(reFloat.groupedAs("frx_value"));
var regexFrx = createRegExp(reFrx.at.lineStart());
var reFry = exactly("\\").and("fry").and(reFloat.groupedAs("fry_value"));
var regexFry = createRegExp(reFry.at.lineStart());
var reFrz = exactly("\\").and("frz").and(reFloat.groupedAs("frz_value"));
var regexFrz = createRegExp(reFrz.at.lineStart());
var reI = exactly("\\").and("i").and(exactly("1").or("0").groupedAs("i_value"));
var regexI = createRegExp(reI.at.lineStart());
var reFs = exactly("\\").and("fs").and(reFloat.groupedAs("fs_value"));
var regexFs = createRegExp(reFs.at.lineStart());
var rePos = exactly("\\").and("pos").and(exactly("(")).and(reFloat.groupedAs("pos_x")).and(exactly(",")).and(reFloat.groupedAs("pos_y")).and(exactly(")"));
var regexPos = createRegExp(rePos.at.lineStart());
var reOrg = exactly("\\").and("org").and(exactly("(")).and(reFloat.groupedAs("org_x")).and(exactly(",")).and(reFloat.groupedAs("org_y")).and(exactly(")"));
var regexOrg = createRegExp(reOrg.at.lineStart());
var reFad = exactly("\\").and("fad").and(exactly("(")).and(reFloat.groupedAs("in")).and(exactly(",")).and(reFloat.groupedAs("out")).and(exactly(")"));
var regexFad = createRegExp(reFad.at.lineStart());
var reFade = exactly("\\").and("fade").and(exactly("(")).and(reFloat.groupedAs("fade_alpha1")).and(exactly(",")).and(reFloat.groupedAs("fade_alpha2")).and(exactly(",")).and(reFloat.groupedAs("fade_alpha3")).and(exactly(",")).and(reFloat.groupedAs("fade_t1")).and(exactly(",")).and(reFloat.groupedAs("fade_t2")).and(exactly(",")).and(reFloat.groupedAs("fade_t3")).and(exactly(",")).and(reFloat.groupedAs("fade_t4")).and(exactly(")"));
var regexFade = createRegExp(reFade.at.lineStart());
var reMoveTimeArgs = exactly(",").and(reFloat.groupedAs("move_t1")).and(exactly(",")).and(reFloat.groupedAs("move_t2")).optionally();
var reMove = exactly("\\").and("move").and(exactly("(")).and(reFloat.groupedAs("move_x1")).and(exactly(",")).and(reFloat.groupedAs("move_y1")).and(exactly(",")).and(reFloat.groupedAs("move_x2")).and(exactly(",")).and(reFloat.groupedAs("move_y2")).and(reMoveTimeArgs).and(exactly(")"));
var regexMove = createRegExp(reMove.at.lineStart());
var reClipRect = exactly("\\").and("clip").and(exactly("(")).and(reFloat.groupedAs("clip_rect_x1")).and(exactly(",")).and(reFloat.groupedAs("clip_rect_y1")).and(exactly(",")).and(reFloat.groupedAs("clip_rect_x2")).and(exactly(",")).and(reFloat.groupedAs("clip_rect_y2")).and(exactly(")"));
var reClipVector = exactly("\\").and("clip").and(exactly("(")).and(reFloat.and(exactly(",")).optionally().groupedAs("clip_vector_scale")).and(oneOrMore(charNotIn(")")).groupedAs("clip_vector_commands")).and(exactly(")"));
var reIclipRect = exactly("\\").and("iclip").and(exactly("(")).and(reFloat.groupedAs("iclip_rect_x1")).and(exactly(",")).and(reFloat.groupedAs("iclip_rect_y1")).and(exactly(",")).and(reFloat.groupedAs("iclip_rect_x2")).and(exactly(",")).and(reFloat.groupedAs("iclip_rect_y2")).and(exactly(")"));
var reIclipVector = exactly("\\").and("iclip").and(exactly("(")).and(reFloat.and(exactly(",")).optionally().groupedAs("iclip_vector_scale")).and(oneOrMore(charNotIn(")")).groupedAs("iclip_vector_commands")).and(exactly(")"));
var reClip = reClipRect.or(reClipVector);
var reIclip = reIclipRect.or(reIclipVector);
var regexClip = createRegExp(reClip.at.lineStart());
var regexIclip = createRegExp(reIclip.at.lineStart());
var reUnknown = exactly("\\").and(oneOrMore(charNotIn("\\")).optionally().groupedAs("unknown_value"));
var regexUnknown = createRegExp(reUnknown.at.lineStart());
var unitTags = reBe.or(reAlpha).or(reXbord).or(reYbord).or(reXshad).or(reYshad).or(reIclip).or(reMove).or(reBlur).or(reBord).or(reShad).or(reFscx).or(reFscy).or(reFade).or(reClip).or(reFsp).or(rePos).or(reOrg).or(reFad).or(rePbo).or(reFrx).or(reFry).or(reFrz).or(reFax).or(reFay).or(reKo).or(reKf).or(reFr).or(reFs).or(reFe).or(reFn).or(reAn).or(reColor1).or(reColor2).or(reColor3).or(reColor4).or(reAlpha1).or(reAlpha2).or(reAlpha3).or(reAlpha4).or(reColor).or(reQ).or(reU).or(reS).or(reP).or(reR).or(reI).or(reB).or(reA).or(reKLowerCase).or(reKUpperCase).or(reUnknown);
var reTGeneral = exactly("\\").at.lineStart().and("t").and(exactly("(")).and(reFloat.groupedAs("arg1").and(exactly(",")).optionally()).and(reFloat.groupedAs("arg2").and(exactly(",")).optionally()).and(reFloat.groupedAs("arg3").and(exactly(",")).optionally()).and(oneOrMore(unitTags).groupedAs("tags")).and(exactly(")"));
var regexTagT = createRegExp(reTGeneral);

// src/math.ts
function hexToNumber(s) {
  return parseInt(s, 16);
}
function numberToHex(n) {
  const int = Math.floor(n);
  return int.toString(16).padStart(2, "0").toUpperCase();
}
function interpolate(min, max, intervals) {
  const reverse = min > max;
  let actualMax = max;
  let actualMin = min;
  if (reverse) {
    actualMax = min;
    actualMin = max;
  }
  const range = actualMax - actualMin;
  const step = range / intervals;
  let sum = actualMin;
  const interpolations = [actualMin];
  for (let i = 1;i < intervals; i++) {
    sum += step;
    interpolations.push(sum);
  }
  interpolations[intervals - 1] = actualMax;
  if (reverse) {
    interpolations.reverse();
  }
  return interpolations;
}
function truncate(n, decimals) {
  if (!Number.isFinite(n) || decimals === Infinity) {
    return n;
  }
  const keptDecimals = Number.isNaN(decimals) ? 0 : Math.max(0, Math.floor(decimals));
  const [integerPart, fractionPart = ""] = numberToPlainDecimalString(n).split(".");
  const keptFraction = fractionPart.substring(0, keptDecimals);
  if (keptFraction.length === 0) {
    return Number(integerPart);
  }
  return Number(`${integerPart}.${keptFraction}`);
}
function numberToPlainDecimalString(n) {
  const text = n.toString();
  const exponentMatch = text.match(regexExponentNumber);
  if (exponentMatch?.groups == null) {
    return text;
  }
  const { sign, lead, rest = "", exponent } = exponentMatch.groups;
  const digits = lead + rest;
  const pointPosition = 1 + Number(exponent);
  if (pointPosition <= 0) {
    return `${sign}0.${"0".repeat(-pointPosition)}${digits}`;
  }
  if (pointPosition >= digits.length) {
    return `${sign}${digits}${"0".repeat(pointPosition - digits.length)}`;
  }
  return `${sign}${digits.substring(0, pointPosition)}.${digits.substring(pointPosition)}`;
}

// src/color.ts
var colorHexLength = 6;
function parseColorBGR(text) {
  const match = text.match(regexColorBGR);
  if (match == null) {
    return null;
  }
  return colorBGRFromHex(match.groups?.color_bgr ?? "");
}
function colorBGRFromHex(hex) {
  const paddedHex = hex.padStart(colorHexLength, "0");
  return {
    blue: hexToNumber(paddedHex.substring(0, 2)),
    green: hexToNumber(paddedHex.substring(2, 4)),
    red: hexToNumber(paddedHex.substring(4, 6))
  };
}
// src/tags/types.ts
var TagName;
((TagName) => {
  TagName["a"] = "a";
  TagName["alpha"] = "alpha";
  TagName["alpha1"] = "1a";
  TagName["alpha2"] = "2a";
  TagName["alpha3"] = "3a";
  TagName["alpha4"] = "4a";
  TagName["an"] = "an";
  TagName["b"] = "b";
  TagName["be"] = "be";
  TagName["blur"] = "blur";
  TagName["bord"] = "bord";
  TagName["clip"] = "clip";
  TagName["color"] = "c";
  TagName["color1"] = "1c";
  TagName["color2"] = "2c";
  TagName["color3"] = "3c";
  TagName["color4"] = "4c";
  TagName["fad"] = "fad";
  TagName["fade"] = "fade";
  TagName["fax"] = "fax";
  TagName["fay"] = "fay";
  TagName["fe"] = "fe";
  TagName["fn"] = "fn";
  TagName["fr"] = "fr";
  TagName["frx"] = "frx";
  TagName["fry"] = "fry";
  TagName["frz"] = "frz";
  TagName["fs"] = "fs";
  TagName["fscx"] = "fscx";
  TagName["fscy"] = "fscy";
  TagName["fsp"] = "fsp";
  TagName["i"] = "i";
  TagName["iclip"] = "iclip";
  TagName["kLowerCase"] = "k";
  TagName["kUpperCase"] = "K";
  TagName["kf"] = "kf";
  TagName["ko"] = "ko";
  TagName["move"] = "move";
  TagName["org"] = "org";
  TagName["p"] = "p";
  TagName["pbo"] = "pbo";
  TagName["pos"] = "pos";
  TagName["q"] = "q";
  TagName["r"] = "r";
  TagName["s"] = "s";
  TagName["shad"] = "shad";
  TagName["t"] = "t";
  TagName["text"] = "text";
  TagName["u"] = "u";
  TagName["unknown"] = "unknown";
  TagName["xbord"] = "xbord";
  TagName["xshad"] = "xshad";
  TagName["ybord"] = "ybord";
  TagName["yshad"] = "yshad";
})(TagName ||= {});

// src/tags/optimize.ts
var overridableTags = new Set([
  "a" /* a */,
  "alpha" /* alpha */,
  "1a" /* alpha1 */,
  "2a" /* alpha2 */,
  "3a" /* alpha3 */,
  "4a" /* alpha4 */,
  "an" /* an */,
  "b" /* b */,
  "be" /* be */,
  "blur" /* blur */,
  "bord" /* bord */,
  "c" /* color */,
  "1c" /* color1 */,
  "2c" /* color2 */,
  "3c" /* color3 */,
  "4c" /* color4 */,
  "fax" /* fax */,
  "fay" /* fay */,
  "fe" /* fe */,
  "fn" /* fn */,
  "fr" /* fr */,
  "frx" /* frx */,
  "fry" /* fry */,
  "frz" /* frz */,
  "fs" /* fs */,
  "fscx" /* fscx */,
  "fscy" /* fscy */,
  "fsp" /* fsp */,
  "i" /* i */,
  "p" /* p */,
  "pbo" /* pbo */,
  "q" /* q */,
  "r" /* r */,
  "s" /* s */,
  "shad" /* shad */,
  "u" /* u */,
  "xbord" /* xbord */,
  "xshad" /* xshad */,
  "ybord" /* ybord */,
  "yshad" /* yshad */,
  "pos" /* pos */,
  "move" /* move */,
  "org" /* org */,
  "fad" /* fad */,
  "fade" /* fade */,
  "clip" /* clip */,
  "iclip" /* iclip */
]);
function optimizeTags(tags) {
  if (tags.length === 0) {
    return [];
  }
  const workingTags = getWorkingTagsAfterReset(tags);
  const lastIndices = getLastTagIndices(workingTags);
  return filterRedundantTags(workingTags, lastIndices);
}
function getWorkingTagsAfterReset(tags) {
  const lastRIndex = tags.findLastIndex((tag) => tag.name === "r" /* r */);
  return lastRIndex !== -1 ? tags.slice(lastRIndex) : tags;
}
function getLastTagIndices(tags) {
  const lastIndices = new Map;
  for (const [i, tag] of tags.entries()) {
    if (overridableTags.has(tag.name)) {
      lastIndices.set(tag.name, i);
    }
  }
  return lastIndices;
}
function filterRedundantTags(tags, lastIndices) {
  const result = [];
  for (const [i, tag] of tags.entries()) {
    if (tag.name === "t" /* t */) {
      const tTag = {
        ...tag,
        tags: optimizeTags(tag.tags)
      };
      result.push(tTag);
      continue;
    }
    if (!overridableTags.has(tag.name) || lastIndices.get(tag.name) === i) {
      result.push(tag);
    }
  }
  return result;
}

// src/content/modifiers.ts
function mergeNeighboringEffects(items) {
  for (const [i, item] of items.entries()) {
    if (item.name != "effect") {
      continue;
    }
    let nextItem = items[i + 1];
    while (nextItem?.name == "effect") {
      item.tags.push(...nextItem.tags);
      items.splice(i + 1, 1);
      nextItem = items[i + 1];
    }
  }
}
function optimizeContent(items) {
  for (const item of items) {
    if (item.name === "effect") {
      item.tags = optimizeTags(item.tags);
    }
  }
}
function truncateNumberTags(items, decimals) {
  forEachTag(items, (tag) => {
    switch (tag.name) {
      case "t" /* t */: {
        if (tag.accel != null) {
          tag.accel = truncate(tag.accel, decimals);
        }
        if (tag.t1 != null) {
          tag.t1 = truncate(tag.t1, decimals);
        }
        if (tag.t2 != null) {
          tag.t2 = truncate(tag.t2, decimals);
        }
        break;
      }
      case "pos" /* pos */:
      case "org" /* org */:
        tag.x = truncate(tag.x, decimals);
        tag.y = truncate(tag.y, decimals);
        break;
      case "move" /* move */:
        tag.x1 = truncate(tag.x1, decimals);
        tag.y1 = truncate(tag.y1, decimals);
        tag.x2 = truncate(tag.x2, decimals);
        tag.y2 = truncate(tag.y2, decimals);
        if (tag.t1 != null) {
          tag.t1 = truncate(tag.t1, decimals);
        }
        if (tag.t2 != null) {
          tag.t2 = truncate(tag.t2, decimals);
        }
        break;
      case "fad" /* fad */:
        tag.in = truncate(tag.in, decimals);
        tag.out = truncate(tag.out, decimals);
        break;
      case "fade" /* fade */:
        tag.t1 = truncate(tag.t1, decimals);
        tag.t2 = truncate(tag.t2, decimals);
        tag.t3 = truncate(tag.t3, decimals);
        tag.t4 = truncate(tag.t4, decimals);
        tag.alpha1 = truncate(tag.alpha1, decimals);
        tag.alpha2 = truncate(tag.alpha2, decimals);
        tag.alpha3 = truncate(tag.alpha3, decimals);
        break;
      case "fe" /* fe */:
        tag.encodingId = Math.floor(tag.encodingId);
        break;
      case "c" /* color */:
      case "1c" /* color1 */:
      case "2c" /* color2 */:
      case "3c" /* color3 */:
      case "4c" /* color4 */:
        tag.blue = Math.floor(tag.blue);
        tag.green = Math.floor(tag.green);
        tag.red = Math.floor(tag.red);
        break;
      case "clip" /* clip */:
      case "iclip" /* iclip */:
        if (tag.type === "rect") {
          tag.x1 = truncate(tag.x1, decimals);
          tag.y1 = truncate(tag.y1, decimals);
          tag.x2 = truncate(tag.x2, decimals);
          tag.y2 = truncate(tag.y2, decimals);
        } else if (tag.scale !== null) {
          tag.scale = truncate(tag.scale, decimals);
        }
        break;
      case "fn" /* fn */:
      case "r" /* r */:
      case "text" /* text */:
      case "unknown" /* unknown */:
        break;
      default:
        if (typeof tag.value === "number") {
          tag.value = truncate(tag.value, decimals);
        }
        break;
    }
  });
}
function forEachTag(items, predicate) {
  for (const item of items) {
    if (item.name != "effect") {
      continue;
    }
    for (const tag of item.tags) {
      predicate(tag);
    }
  }
}
function tagsToItems(tags) {
  const items = [
    {
      name: "effect",
      tags
    }
  ];
  return items;
}
function itemsToTags(items) {
  const fx = items.find((x) => x.name === "effect");
  if (fx == null || fx.name != "effect") {
    return [];
  }
  return fx.tags;
}
// src/tags/registry.ts
function defineTagParser(definition) {
  const stringify = definition.stringify ?? singleValueTagToString;
  return {
    name: definition.name,
    regex: definition.regex,
    parse: definition.parse,
    stringify: (tag) => stringify(tag)
  };
}
function singleValueTagToString(tag) {
  const value = "value" in tag ? tag.value : "";
  return `\\${tag.name}${value}`;
}
function colorTagToString(tag) {
  const hexBlue = numberToHex(tag.blue);
  const hexGreen = numberToHex(tag.green);
  const hexRed = numberToHex(tag.red);
  return `\\${tag.name}&H${hexBlue}${hexGreen}${hexRed}&`;
}
function pointTagToString(tag) {
  return `\\${tag.name}(${tag.x},${tag.y})`;
}
function clipTagToString(tag) {
  if (tag.type === "rect") {
    return `\\${tag.name}(${tag.x1},${tag.y1},${tag.x2},${tag.y2})`;
  }
  const scaleText = tag.scale !== null ? `${tag.scale},` : "";
  return `\\${tag.name}(${scaleText}${tag.commands})`;
}
function fadTagToString(tag) {
  return `\\fad(${tag.in},${tag.out})`;
}
function fadeTagToString(tag) {
  return `\\fade(${tag.alpha1},${tag.alpha2},${tag.alpha3},${tag.t1},${tag.t2},${tag.t3},${tag.t4})`;
}
function fontEncodingTagToString(tag) {
  return `\\fe${tag.encodingId}`;
}
function fontNameTagToString(tag) {
  return `\\fn${tag.font}`;
}
function resetTagToString(tag) {
  return `\\r${tag.style}`;
}
function moveTagToString(tag) {
  const timeText = tag.t1 != null && tag.t2 != null ? `,${tag.t1},${tag.t2}` : "";
  return `\\move(${tag.x1},${tag.y1},${tag.x2},${tag.y2}${timeText})`;
}
var tagParsers = [
  defineTagParser({
    name: "move" /* move */,
    regex: regexMove,
    parse: (groups) => ({
      name: "move" /* move */,
      x1: Number(groups.move_x1 ?? "0"),
      y1: Number(groups.move_y1 ?? "0"),
      x2: Number(groups.move_x2 ?? "0"),
      y2: Number(groups.move_y2 ?? "0"),
      t1: groups.move_t1 ? Number(groups.move_t1) : null,
      t2: groups.move_t2 ? Number(groups.move_t2) : null
    }),
    stringify: moveTagToString
  }),
  defineTagParser({
    name: "alpha" /* alpha */,
    regex: regexAlpha,
    parse: (groups) => ({
      name: "alpha" /* alpha */,
      value: groups.alpha_value ?? ""
    })
  }),
  defineTagParser({
    name: "xbord" /* xbord */,
    regex: regexXbord,
    parse: (groups) => {
      const value = Number(groups.xbord_value ?? "0");
      return {
        name: "xbord" /* xbord */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "ybord" /* ybord */,
    regex: regexYbord,
    parse: (groups) => {
      const value = Number(groups.ybord_value ?? "0");
      return {
        name: "ybord" /* ybord */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "xshad" /* xshad */,
    regex: regexXshad,
    parse: (groups) => {
      const value = Number(groups.xshad_value ?? "0");
      return {
        name: "xshad" /* xshad */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "yshad" /* yshad */,
    regex: regexYshad,
    parse: (groups) => {
      const value = Number(groups.yshad_value ?? "0");
      return {
        name: "yshad" /* yshad */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "iclip" /* iclip */,
    regex: regexIclip,
    parse: (groups) => {
      if (groups.iclip_rect_x1 !== undefined) {
        return {
          name: "iclip" /* iclip */,
          type: "rect",
          x1: Number(groups.iclip_rect_x1),
          y1: Number(groups.iclip_rect_y1),
          x2: Number(groups.iclip_rect_x2),
          y2: Number(groups.iclip_rect_y2)
        };
      }
      return {
        name: "iclip" /* iclip */,
        type: "vector",
        scale: groups.iclip_vector_scale ? Number(groups.iclip_vector_scale.replace(",", "")) : null,
        commands: groups.iclip_vector_commands ?? ""
      };
    },
    stringify: clipTagToString
  }),
  defineTagParser({
    name: "blur" /* blur */,
    regex: regexBlur,
    parse: (groups) => {
      const value = Number(groups.blur_value ?? "0");
      return {
        name: "blur" /* blur */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "bord" /* bord */,
    regex: regexBord,
    parse: (groups) => {
      const value = Number(groups.bord_value ?? "0");
      return {
        name: "bord" /* bord */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "shad" /* shad */,
    regex: regexShad,
    parse: (groups) => {
      const value = Number(groups.shad_value ?? "0");
      return {
        name: "shad" /* shad */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fscx" /* fscx */,
    regex: regexFscx,
    parse: (groups) => {
      const value = Number(groups.fscx_value ?? "0");
      return {
        name: "fscx" /* fscx */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fscy" /* fscy */,
    regex: regexFscy,
    parse: (groups) => {
      const value = Number(groups.fscy_value ?? "0");
      return {
        name: "fscy" /* fscy */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fade" /* fade */,
    regex: regexFade,
    parse: (groups) => ({
      name: "fade" /* fade */,
      alpha1: Number(groups.fade_alpha1 ?? "0"),
      alpha2: Number(groups.fade_alpha2 ?? "0"),
      alpha3: Number(groups.fade_alpha3 ?? "0"),
      t1: Number(groups.fade_t1 ?? "0"),
      t2: Number(groups.fade_t2 ?? "0"),
      t3: Number(groups.fade_t3 ?? "0"),
      t4: Number(groups.fade_t4 ?? "0")
    }),
    stringify: fadeTagToString
  }),
  defineTagParser({
    name: "clip" /* clip */,
    regex: regexClip,
    parse: (groups) => {
      if (groups.clip_rect_x1 !== undefined) {
        return {
          name: "clip" /* clip */,
          type: "rect",
          x1: Number(groups.clip_rect_x1),
          y1: Number(groups.clip_rect_y1),
          x2: Number(groups.clip_rect_x2),
          y2: Number(groups.clip_rect_y2)
        };
      }
      return {
        name: "clip" /* clip */,
        type: "vector",
        scale: groups.clip_vector_scale ? Number(groups.clip_vector_scale.replace(",", "")) : null,
        commands: groups.clip_vector_commands ?? ""
      };
    },
    stringify: clipTagToString
  }),
  defineTagParser({
    name: "fsp" /* fsp */,
    regex: regexFsp,
    parse: (groups) => {
      const value = Number(groups.fsp_value ?? "0");
      return {
        name: "fsp" /* fsp */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "pos" /* pos */,
    regex: regexPos,
    parse: (groups) => ({
      name: "pos" /* pos */,
      x: Number(groups.pos_x ?? "0"),
      y: Number(groups.pos_y ?? "0")
    }),
    stringify: pointTagToString
  }),
  defineTagParser({
    name: "org" /* org */,
    regex: regexOrg,
    parse: (groups) => ({
      name: "org" /* org */,
      x: Number(groups.org_x ?? "0"),
      y: Number(groups.org_y ?? "0")
    }),
    stringify: pointTagToString
  }),
  defineTagParser({
    name: "fad" /* fad */,
    regex: regexFad,
    parse: (groups) => ({
      name: "fad" /* fad */,
      in: Number(groups.in ?? "0"),
      out: Number(groups.out ?? "0")
    }),
    stringify: fadTagToString
  }),
  defineTagParser({
    name: "frx" /* frx */,
    regex: regexFrx,
    parse: (groups) => {
      const value = Number(groups.frx_value ?? "0");
      return {
        name: "frx" /* frx */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fry" /* fry */,
    regex: regexFry,
    parse: (groups) => {
      const value = Number(groups.fry_value ?? "0");
      return {
        name: "fry" /* fry */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "frz" /* frz */,
    regex: regexFrz,
    parse: (groups) => {
      const value = Number(groups.frz_value ?? "0");
      return {
        name: "frz" /* frz */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fax" /* fax */,
    regex: regexFax,
    parse: (groups) => {
      const value = Number(groups.fax_value ?? "0");
      return {
        name: "fax" /* fax */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fay" /* fay */,
    regex: regexFay,
    parse: (groups) => {
      const value = Number(groups.fay_value ?? "0");
      return {
        name: "fay" /* fay */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "pbo" /* pbo */,
    regex: regexPbo,
    parse: (groups) => {
      const value = Number(groups.pbo_value ?? "0");
      return {
        name: "pbo" /* pbo */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fe" /* fe */,
    regex: regexFe,
    parse: (groups) => ({
      name: "fe" /* fe */,
      encodingId: Number(groups.fe_value ?? "0")
    }),
    stringify: fontEncodingTagToString
  }),
  defineTagParser({
    name: "fn" /* fn */,
    regex: regexFn,
    parse: (groups) => ({
      name: "fn" /* fn */,
      font: groups.fn_value ?? ""
    }),
    stringify: fontNameTagToString
  }),
  defineTagParser({
    name: "an" /* an */,
    regex: regexAn,
    parse: (groups) => {
      const value = Number(groups.an_value ?? "0");
      return {
        name: "an" /* an */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "be" /* be */,
    regex: regexBe,
    parse: (groups) => {
      const value = Number(groups.be_value ?? "0");
      return {
        name: "be" /* be */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fr" /* fr */,
    regex: regexFr,
    parse: (groups) => {
      const value = Number(groups.fr_value ?? "0");
      return {
        name: "fr" /* fr */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "fs" /* fs */,
    regex: regexFs,
    parse: (groups) => {
      const value = Number(groups.fs_value ?? "0");
      return {
        name: "fs" /* fs */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "ko" /* ko */,
    regex: regexKo,
    parse: (groups) => {
      const value = Number(groups.ko_value ?? "0");
      return {
        name: "ko" /* ko */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "kf" /* kf */,
    regex: regexKf,
    parse: (groups) => {
      const value = Number(groups.kf_value ?? "0");
      return {
        name: "kf" /* kf */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "1c" /* color1 */,
    regex: regexColor1,
    parse: (groups) => ({
      name: "1c" /* color1 */,
      ...colorBGRFromHex(groups.color1_hex ?? "")
    }),
    stringify: colorTagToString
  }),
  defineTagParser({
    name: "2c" /* color2 */,
    regex: regexColor2,
    parse: (groups) => ({
      name: "2c" /* color2 */,
      ...colorBGRFromHex(groups.color2_hex ?? "")
    }),
    stringify: colorTagToString
  }),
  defineTagParser({
    name: "3c" /* color3 */,
    regex: regexColor3,
    parse: (groups) => ({
      name: "3c" /* color3 */,
      ...colorBGRFromHex(groups.color3_hex ?? "")
    }),
    stringify: colorTagToString
  }),
  defineTagParser({
    name: "4c" /* color4 */,
    regex: regexColor4,
    parse: (groups) => ({
      name: "4c" /* color4 */,
      ...colorBGRFromHex(groups.color4_hex ?? "")
    }),
    stringify: colorTagToString
  }),
  defineTagParser({
    name: "1a" /* alpha1 */,
    regex: regexAlpha1,
    parse: (groups) => ({
      name: "1a" /* alpha1 */,
      value: groups.alpha1_value ?? ""
    })
  }),
  defineTagParser({
    name: "2a" /* alpha2 */,
    regex: regexAlpha2,
    parse: (groups) => ({
      name: "2a" /* alpha2 */,
      value: groups.alpha2_value ?? ""
    })
  }),
  defineTagParser({
    name: "3a" /* alpha3 */,
    regex: regexAlpha3,
    parse: (groups) => ({
      name: "3a" /* alpha3 */,
      value: groups.alpha3_value ?? ""
    })
  }),
  defineTagParser({
    name: "4a" /* alpha4 */,
    regex: regexAlpha4,
    parse: (groups) => ({
      name: "4a" /* alpha4 */,
      value: groups.alpha4_value ?? ""
    })
  }),
  defineTagParser({
    name: "k" /* kLowerCase */,
    regex: regexKLowerCase,
    parse: (groups) => {
      const value = Number(groups.k_lower_case_value ?? "0");
      return {
        name: "k" /* kLowerCase */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "K" /* kUpperCase */,
    regex: regexKUpperCase,
    parse: (groups) => {
      const value = Number(groups.k_upper_case_value ?? "0");
      return {
        name: "K" /* kUpperCase */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "q" /* q */,
    regex: regexQ,
    parse: (groups) => {
      const value = Number(groups.q_value ?? "0");
      return {
        name: "q" /* q */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "s" /* s */,
    regex: regexS,
    parse: (groups) => {
      const value = Number(groups.s_value ?? "0");
      return {
        name: "s" /* s */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "u" /* u */,
    regex: regexU,
    parse: (groups) => {
      const value = Number(groups.u_value ?? "0");
      return {
        name: "u" /* u */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "r" /* r */,
    regex: regexR,
    parse: (groups) => ({
      name: "r" /* r */,
      style: groups.r_value ?? ""
    }),
    stringify: resetTagToString
  }),
  defineTagParser({
    name: "p" /* p */,
    regex: regexP,
    parse: (groups) => {
      const value = Number(groups.p_value ?? "0");
      return {
        name: "p" /* p */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "i" /* i */,
    regex: regexI,
    parse: (groups) => {
      const value = Number(groups.i_value ?? "0");
      return {
        name: "i" /* i */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "c" /* color */,
    regex: regexColor,
    parse: (groups) => ({
      name: "c" /* color */,
      ...colorBGRFromHex(groups.color_hex ?? "")
    }),
    stringify: colorTagToString
  }),
  defineTagParser({
    name: "b" /* b */,
    regex: regexB,
    parse: (groups) => {
      const value = Number(groups.b_value ?? "0");
      return {
        name: "b" /* b */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  }),
  defineTagParser({
    name: "a" /* a */,
    regex: regexA,
    parse: (groups) => {
      const value = Number(groups.a_value ?? "0");
      return {
        name: "a" /* a */,
        value: Number.isNaN(value) ? 0 : value
      };
    }
  })
];
var tagParsersByFirstLetter = groupByFirstLetterLongestNameFirst(tagParsers);
var tagParsersByName = new Map(tagParsers.map((parser) => [parser.name, parser]));
function findTagParserCandidates(firstLetter) {
  return tagParsersByFirstLetter.get(firstLetter) ?? [];
}
function findTagParserByName(name) {
  return tagParsersByName.get(name);
}
function groupByFirstLetterLongestNameFirst(parsers) {
  const groups = new Map;
  const longestNameFirst = [...parsers].sort((left, right) => right.name.length - left.name.length);
  for (const parser of longestNameFirst) {
    const firstLetter = parser.name.charAt(0);
    groups.set(firstLetter, [...groups.get(firstLetter) ?? [], parser]);
  }
  return groups;
}

// src/tags/parse.ts
function parseTags(text, tags) {
  let remaining = text;
  while (remaining.length > 0) {
    const leading = parseLeadingTag(remaining);
    tags.push(leading.tag);
    remaining = remaining.substring(leading.length);
  }
  return tags;
}
function parseTagT(text, tags, tagNameSource, matchTagT) {
  if (tagNameSource.startsWith("t" /* t */)) {
    tags.push(tagTFromMatch(matchTagT));
  }
  return parseTags(text.substring(matchTagT[0].length), tags);
}
function parseLeadingTag(text) {
  return parseLeadingTagT(text) ?? parseLeadingText(text) ?? parseLeadingUnitTag(text);
}
function parseLeadingTagT(text) {
  const matchTagT = text.match(regexTagT);
  if (matchTagT == null) {
    return null;
  }
  return {
    tag: tagTFromMatch(matchTagT),
    length: matchTagT[0].length
  };
}
function parseLeadingText(text) {
  const value = text.match(regexText)?.[0];
  if (value == null) {
    return null;
  }
  return {
    tag: {
      name: "text" /* text */,
      value
    },
    length: value.length
  };
}
function parseLeadingUnitTag(text) {
  return parseLeadingKnownTag(text) ?? parseLeadingUnknownTag(text);
}
function parseLeadingKnownTag(text) {
  const tagNameStart = 1;
  for (const parser of findTagParserCandidates(text.charAt(tagNameStart))) {
    if (!text.startsWith(parser.name, tagNameStart)) {
      continue;
    }
    const match = text.match(parser.regex);
    if (match != null) {
      return {
        tag: parser.parse(match.groups ?? {}),
        length: match[0].length
      };
    }
  }
  return null;
}
function parseLeadingUnknownTag(text) {
  const tagText = text.match(regexUnknown)?.[0] ?? text;
  return {
    tag: {
      name: "unknown" /* unknown */,
      value: tagText
    },
    length: tagText.length
  };
}
function tagTFromMatch(matchTagT) {
  const match = matchTagT[0].match(regexTagT)?.groups;
  const subtags = parseTags(match?.tags ?? "", []);
  const arg1 = match?.arg1 ? Number(match.arg1) : null;
  const arg2 = match?.arg2 ? Number(match.arg2) : null;
  const arg3 = match?.arg3 ? Number(match.arg3) : null;
  const tag = {
    name: "t" /* t */,
    accel: null,
    t1: null,
    t2: null,
    tags: subtags
  };
  if (arg1 !== null && arg2 !== null && arg3 !== null) {
    tag.t1 = arg1;
    tag.t2 = arg2;
    tag.accel = arg3;
  } else if (arg1 !== null && arg2 !== null && arg3 === null) {
    tag.t1 = arg1;
    tag.t2 = arg2;
    tag.accel = null;
  } else if (arg1 !== null) {
    tag.accel = arg1;
  }
  return tag;
}

// src/drawing/types.ts
var DrawingCommandNames;
((DrawingCommandNames) => {
  DrawingCommandNames["move"] = "m";
  DrawingCommandNames["moveNoClose"] = "n";
  DrawingCommandNames["line"] = "l";
  DrawingCommandNames["bezier"] = "b";
  DrawingCommandNames["spline"] = "s";
  DrawingCommandNames["extendSpline"] = "p";
  DrawingCommandNames["closeSpline"] = "c";
})(DrawingCommandNames ||= {});
var DrawingCommandName = _enum(DrawingCommandNames);

// src/drawing/parse.ts
function parseDrawingCommands(text) {
  const commands = [];
  const tokens = text.trim().split(/\s+/);
  if (tokens.length === 0 || tokens[0] === "") {
    return commands;
  }
  let i = 0;
  while (i < tokens.length) {
    const token = (tokens[i] ?? "").toLowerCase();
    switch (token) {
      case "m" /* move */: {
        if (i + 2 < tokens.length) {
          commands.push({
            name: "m" /* move */,
            x: Number(tokens[i + 1]),
            y: Number(tokens[i + 2])
          });
          i += 3;
        } else {
          i++;
        }
        break;
      }
      case "n" /* moveNoClose */: {
        if (i + 2 < tokens.length) {
          commands.push({
            name: "n" /* moveNoClose */,
            x: Number(tokens[i + 1]),
            y: Number(tokens[i + 2])
          });
          i += 3;
        } else {
          i++;
        }
        break;
      }
      case "l" /* line */: {
        if (i + 2 < tokens.length) {
          commands.push({
            name: "l" /* line */,
            x: Number(tokens[i + 1]),
            y: Number(tokens[i + 2])
          });
          i += 3;
        } else {
          i++;
        }
        break;
      }
      case "b" /* bezier */: {
        if (i + 6 < tokens.length) {
          commands.push({
            name: "b" /* bezier */,
            x1: Number(tokens[i + 1]),
            y1: Number(tokens[i + 2]),
            x2: Number(tokens[i + 3]),
            y2: Number(tokens[i + 4]),
            x3: Number(tokens[i + 5]),
            y3: Number(tokens[i + 6])
          });
          i += 7;
        } else {
          i++;
        }
        break;
      }
      case "p" /* extendSpline */: {
        if (i + 2 < tokens.length) {
          commands.push({
            name: "p" /* extendSpline */,
            x: Number(tokens[i + 1]),
            y: Number(tokens[i + 2])
          });
          i += 3;
        } else {
          i++;
        }
        break;
      }
      case "c" /* closeSpline */: {
        commands.push({
          name: "c" /* closeSpline */
        });
        i += 1;
        break;
      }
      case "s" /* spline */: {
        const points = [];
        i++;
        while (i + 1 < tokens.length) {
          const xStr = tokens[i] ?? "";
          const yStr = tokens[i + 1] ?? "";
          if (isDrawingCommandToken(xStr)) {
            break;
          }
          points.push({ x: Number(xStr), y: Number(yStr) });
          i += 2;
        }
        commands.push({
          name: "s" /* spline */,
          points
        });
        break;
      }
      default:
        if (isImplicitLineStart(tokens, i)) {
          commands.push({
            name: "l" /* line */,
            x: Number(token),
            y: Number(tokens[i + 1])
          });
          i += 2;
        } else {
          i++;
        }
        break;
    }
  }
  return commands;
}
function isDrawingCommandToken(token) {
  return DrawingCommandName.safeParse(token.toLowerCase()).success;
}
function isImplicitLineStart(tokens, index) {
  return isNumberToken(tokens[index]) && isNumberToken(tokens[index + 1]);
}
function isNumberToken(token) {
  return token != null && !Number.isNaN(Number(token));
}

// src/content/parse.ts
function parseContent(text) {
  const items = [];
  const result = text.matchAll(regexContent);
  let currentDrawingLevel = 0;
  for (const match of result) {
    if (match.groups?.fx) {
      const rawTags = match.groups.fx.substring(1, match.groups.fx.length - 1);
      const tags = [];
      parseTags(rawTags, tags);
      for (const tag of tags) {
        if (tag.name === "p" /* p */) {
          currentDrawingLevel = tag.value;
        }
      }
      items.push({
        name: "effect",
        tags
      });
      continue;
    }
    if (match.groups?.txt) {
      if (currentDrawingLevel > 0) {
        items.push({
          name: "drawing",
          commands: parseDrawingCommands(match.groups?.txt)
        });
      } else {
        items.push({
          name: "text",
          value: match.groups?.txt
        });
      }
      continue;
    }
  }
  return items;
}
// src/drawing/stringify.ts
function drawingCommandsToString(commands) {
  if (!commands || commands.length === 0)
    return "";
  const parts = [];
  let lastCommandName = null;
  for (const cmd of commands) {
    const showName = cmd.name !== lastCommandName || cmd.name !== "l" /* line */;
    switch (cmd.name) {
      case "m" /* move */:
      case "n" /* moveNoClose */:
      case "l" /* line */:
      case "p" /* extendSpline */:
        parts.push(`${showName ? cmd.name + " " : ""}${cmd.x} ${cmd.y}`);
        break;
      case "b" /* bezier */:
        parts.push(`${showName ? cmd.name + " " : ""}${cmd.x1} ${cmd.y1} ${cmd.x2} ${cmd.y2} ${cmd.x3} ${cmd.y3}`);
        break;
      case "c" /* closeSpline */:
        parts.push(`${cmd.name}`);
        break;
      case "s" /* spline */: {
        const pointsStr = cmd.points.map((p) => `${p.x} ${p.y}`).join(" ");
        parts.push(`${showName ? cmd.name + " " : ""}${pointsStr}`);
        break;
      }
    }
    lastCommandName = cmd.name;
  }
  return parts.join(" ");
}

// src/content/stringify.ts
function contentEffectToString(item) {
  let s = "";
  for (const tag of item.tags) {
    s += tagInEffectToString(tag);
  }
  return s;
}
function tagInEffectToString(tag) {
  switch (tag.name) {
    case "t" /* t */:
      return transformTagToString(tag);
    case "text" /* text */:
    case "unknown" /* unknown */:
      return tag.value;
    default:
      return findTagParserByName(tag.name)?.stringify(tag) ?? "";
  }
}
function transformTagToString(tag) {
  const subcontent = contentEffectToString({
    name: "effect",
    tags: tag.tags
  });
  if (tag.t1 !== null && tag.t2 !== null && tag.accel !== null) {
    return `\\t(${tag.t1},${tag.t2},${tag.accel},${subcontent})`;
  }
  if (tag.t1 !== null && tag.t2 !== null) {
    return `\\t(${tag.t1},${tag.t2},${subcontent})`;
  }
  if (tag.accel !== null) {
    return `\\t(${tag.accel},${subcontent})`;
  }
  return `\\t(${subcontent})`;
}
function tagToString(tag) {
  return contentEffectToString({
    name: "effect",
    tags: [tag]
  });
}
function contentsToString(items) {
  let s = "";
  for (const item of items) {
    if (item.name === "text") {
      s += item.value;
      continue;
    }
    if (item.name === "drawing") {
      s += drawingCommandsToString(item.commands);
      continue;
    }
    s += "{" + contentEffectToString(item) + "}";
  }
  return s;
}
// src/karaoke.ts
function splitSyllabes(line) {
  const syls = [];
  const words = line.content.split(" ");
  for (const [i, word] of words.entries()) {
    if (isRomajiWord(word)) {
      const matches = word.matchAll(regexRomaji);
      for (const match of matches) {
        syls.push({
          text: match[1] ?? "",
          durationInMs: 0
        });
      }
    } else {
      syls.push({
        text: word,
        durationInMs: 0
      });
    }
    const isLastWord = i == words.length - 1;
    const previousSyllable = syls.at(-1);
    if (!isLastWord && previousSyllable != null) {
      previousSyllable.text += " ";
    }
  }
  const lastSyllable = syls.at(-1);
  if (lastSyllable == null) {
    return;
  }
  const lineDurationInSeconds = calculateLineDurationInSeconds(line);
  const sylDurationInMs = Math.floor(Math.round(lineDurationInSeconds * 100 / syls.length));
  const karaokeDurationInMs = syls.length * sylDurationInMs;
  for (const syl of syls) {
    syl.durationInMs = sylDurationInMs;
  }
  const karaokeDurationMatchesLineDuration = karaokeDurationInMs === lineDurationInSeconds * 100;
  if (!karaokeDurationMatchesLineDuration) {
    const lineDurationInMs = lineDurationInSeconds * 100;
    const deltaInMs = lineDurationInMs - karaokeDurationInMs;
    lastSyllable.durationInMs += deltaInMs;
  }
  const items = [];
  for (const syl of syls) {
    items.push({
      name: "effect",
      tags: [
        {
          name: "kf" /* kf */,
          value: syl.durationInMs
        }
      ]
    }, {
      name: "text",
      value: syl.text
    });
  }
  line.content = contentsToString(items);
}
function isRomajiWord(word) {
  let expectedMatchIndex = 0;
  for (const match of word.matchAll(regexRomaji)) {
    if (match.index !== expectedMatchIndex) {
      return false;
    }
    expectedMatchIndex += match[0].length;
  }
  return expectedMatchIndex === word.length;
}
// src/time.ts
function secondsToTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds / 3600 - hours) * 60);
  seconds = seconds - hours * 3600 - minutes * 60;
  return {
    hours,
    minutes,
    seconds
  };
}
function parseTime(text) {
  const match = text.match(regexTimeParts);
  if (match == null) {
    return null;
  }
  const hours = Math.floor(Number(match.groups?.h ?? "0"));
  const minutes = Math.floor(Number(match.groups?.m ?? "0"));
  const seconds = Number(match.groups?.s ?? "0");
  const time = {
    hours,
    minutes,
    seconds
  };
  adjustTimeOverplus(time);
  return time;
}
function adjustTimeOverplus(time) {
  if (Number.isFinite(time.seconds)) {
    const carriedMinutes = Math.floor(time.seconds / 60);
    time.seconds -= carriedMinutes * 60;
    time.minutes += carriedMinutes;
  }
  if (Number.isFinite(time.minutes)) {
    const carriedHours = Math.floor(time.minutes / 60);
    time.minutes -= carriedHours * 60;
    time.hours += carriedHours;
  }
  if (time.hours < 0) {
    time.hours = 0;
    time.minutes = 0;
    time.seconds = 0;
  }
  if (time.hours >= 9) {
    time.hours = 9;
    time.minutes = 59;
    time.seconds = 59.99;
  }
}
function timeToString(time) {
  adjustTimeOverplus(time);
  const hours = time.hours.toFixed(0);
  const minutes = time.minutes.toFixed(0).padStart("00".length, "0");
  const seconds = time.seconds.toFixed(2).padStart("00.00".length, "0");
  return `${hours}:${minutes}:${seconds}`;
}
function timeToSeconds(time) {
  adjustTimeOverplus(time);
  const seconds = time.hours * 3600 + time.minutes * 60 + time.seconds;
  return seconds;
}
function sumTimes(t1, t2) {
  const seconds1 = timeToSeconds(t1);
  const seconds2 = timeToSeconds(t2);
  const totalSeconds = seconds1 + seconds2;
  return secondsToTime(totalSeconds);
}
function subtractTimes(minuend, subtracting) {
  const minuendSeconds = timeToSeconds(minuend);
  const subtractingSeconds = timeToSeconds(subtracting);
  const deltaSeconds = minuendSeconds - subtractingSeconds;
  return secondsToTime(deltaSeconds);
}

// src/line.ts
var LINE_TYPE_DIALOGUE = "Dialogue";
var LINE_TYPE_COMMENT = "Comment";
function parseLine(text) {
  const match = text.match(regexLine);
  if (match == null) {
    return null;
  }
  const groups = match.groups;
  const start = parseTime(groups?.start ?? "");
  if (start == null) {
    return null;
  }
  const end = parseTime(groups?.end ?? "");
  if (end == null) {
    return null;
  }
  const line = {
    type: groups?.type === LINE_TYPE_COMMENT ? LINE_TYPE_COMMENT : LINE_TYPE_DIALOGUE,
    layer: Number(groups?.layer ?? "0"),
    start,
    end,
    style: groups?.style ?? "",
    actor: groups?.actor ?? "",
    marginLeft: Number(groups?.marginLeft ?? "0"),
    marginRight: Number(groups?.marginRight ?? "0"),
    marginVertical: Number(groups?.marginVertical ?? "0"),
    effect: groups?.effect ?? "",
    content: groups?.content ?? ""
  };
  return line;
}
function lineToString(line) {
  let s = line.type;
  s += ": ";
  s += Math.floor(line.layer);
  s += ",";
  s += timeToString(line.start);
  s += ",";
  s += timeToString(line.end);
  s += ",";
  s += line.style;
  s += ",";
  s += line.actor;
  s += ",";
  s += Math.floor(line.marginLeft);
  s += ",";
  s += Math.floor(line.marginRight);
  s += ",";
  s += Math.floor(line.marginVertical);
  s += ",";
  s += line.effect;
  s += ",";
  s += line.content;
  return s;
}
function calculateLineDurationInSeconds(line) {
  const duration = timeToSeconds(line.end) - timeToSeconds(line.start);
  return duration;
}
function generateDefaultLine() {
  return {
    type: "Dialogue",
    layer: 0,
    start: {
      hours: 0,
      minutes: 0,
      seconds: 0
    },
    end: {
      hours: 0,
      minutes: 0,
      seconds: 5
    },
    style: "Default",
    actor: "",
    marginLeft: 0,
    marginRight: 0,
    marginVertical: 0,
    effect: "",
    content: ""
  };
}
// src/tags/find.ts
function findTag(items, tagName) {
  const fx = items.find((item) => item.name === "effect");
  if (fx?.name !== "effect") {
    return null;
  }
  const tag = fx.tags.find((tag) => tag.name === tagName);
  if (tag?.name !== tagName) {
    return null;
  }
  return tag;
}
function findAllTags(items, tagName) {
  return items.flatMap((item) => item.name === "effect" ? item.tags : []).filter((tag) => tag.name === tagName);
}
function findA(items) {
  return findTag(items, "a" /* a */);
}
function findB(items) {
  return findTag(items, "b" /* b */);
}
function findColor(items) {
  return findTag(items, "c" /* color */);
}
function findColor1(items) {
  return findTag(items, "1c" /* color1 */);
}
function findColor2(items) {
  return findTag(items, "2c" /* color2 */);
}
function findColor3(items) {
  return findTag(items, "3c" /* color3 */);
}
function findColor4(items) {
  return findTag(items, "4c" /* color4 */);
}
function findAlpha(items) {
  return findTag(items, "alpha" /* alpha */);
}
function findAlpha1(items) {
  return findTag(items, "1a" /* alpha1 */);
}
function findAlpha2(items) {
  return findTag(items, "2a" /* alpha2 */);
}
function findAlpha3(items) {
  return findTag(items, "3a" /* alpha3 */);
}
function findAlpha4(items) {
  return findTag(items, "4a" /* alpha4 */);
}
function findAn(items) {
  return findTag(items, "an" /* an */);
}
function findBe(items) {
  return findTag(items, "be" /* be */);
}
function findBlur(items) {
  return findTag(items, "blur" /* blur */);
}
function findBord(items) {
  return findTag(items, "bord" /* bord */);
}
function findXbord(items) {
  return findTag(items, "xbord" /* xbord */);
}
function findYbord(items) {
  return findTag(items, "ybord" /* ybord */);
}
function findShad(items) {
  return findTag(items, "shad" /* shad */);
}
function findXshad(items) {
  return findTag(items, "xshad" /* xshad */);
}
function findYshad(items) {
  return findTag(items, "yshad" /* yshad */);
}
function findFr(items) {
  return findTag(items, "fr" /* fr */);
}
function findFrx(items) {
  return findTag(items, "frx" /* frx */);
}
function findFry(items) {
  return findTag(items, "fry" /* fry */);
}
function findFrz(items) {
  return findTag(items, "frz" /* frz */);
}
function findFax(items) {
  return findTag(items, "fax" /* fax */);
}
function findFay(items) {
  return findTag(items, "fay" /* fay */);
}
function findP(items) {
  return findTag(items, "p" /* p */);
}
function findPbo(items) {
  return findTag(items, "pbo" /* pbo */);
}
function findQ(items) {
  return findTag(items, "q" /* q */);
}
function findS(items) {
  return findTag(items, "s" /* s */);
}
function findU(items) {
  return findTag(items, "u" /* u */);
}
function findR(items) {
  return findTag(items, "r" /* r */);
}
function findFe(items) {
  return findTag(items, "fe" /* fe */);
}
function findFn(items) {
  return findTag(items, "fn" /* fn */);
}
function findFscx(items) {
  return findTag(items, "fscx" /* fscx */);
}
function findFscy(items) {
  return findTag(items, "fscy" /* fscy */);
}
function findFsp(items) {
  return findTag(items, "fsp" /* fsp */);
}
function findKLowerCase(items) {
  return findTag(items, "k" /* kLowerCase */);
}
function findKUpperCase(items) {
  return findTag(items, "K" /* kUpperCase */);
}
function findKo(items) {
  return findTag(items, "ko" /* ko */);
}
function findKf(items) {
  return findTag(items, "kf" /* kf */);
}
function findI(items) {
  return findTag(items, "i" /* i */);
}
function findFs(items) {
  return findTag(items, "fs" /* fs */);
}
function findPos(items) {
  return findTag(items, "pos" /* pos */);
}
function findOrg(items) {
  return findTag(items, "org" /* org */);
}
function findFad(items) {
  return findTag(items, "fad" /* fad */);
}
function findFade(items) {
  return findTag(items, "fade" /* fade */);
}
function findClip(items) {
  return findTag(items, "clip" /* clip */);
}
function findIclip(items) {
  return findTag(items, "iclip" /* iclip */);
}
function findMove(items) {
  return findTag(items, "move" /* move */);
}
function findT(items) {
  return findTag(items, "t" /* t */);
}
// src/tags/set.ts
function setSingleValueTag(items, tagName, newValue) {
  const defaultTag = { name: tagName, value: newValue };
  const [updated, tag] = setTag(items, tagName, defaultTag);
  if (!updated) {
    tag.value = newValue;
  }
  return tag;
}
function setColorTag(items, tagName, blue, green, red) {
  const defaultTag = { name: tagName, blue, green, red };
  const [updated, tag] = setTag(items, tagName, defaultTag);
  if (!updated) {
    tag.blue = blue;
    tag.green = green;
    tag.red = red;
  }
  return tag;
}
var setA = (items, newValue) => setSingleValueTag(items, "a" /* a */, newValue);
var setAn = (items, newValue) => setSingleValueTag(items, "an" /* an */, newValue);
var setB = (items, newValue) => setSingleValueTag(items, "b" /* b */, newValue);
var setColor = (items, blue, green, red) => setColorTag(items, "c" /* color */, blue, green, red);
var setColor1 = (items, blue, green, red) => setColorTag(items, "1c" /* color1 */, blue, green, red);
var setColor2 = (items, blue, green, red) => setColorTag(items, "2c" /* color2 */, blue, green, red);
var setColor3 = (items, blue, green, red) => setColorTag(items, "3c" /* color3 */, blue, green, red);
var setColor4 = (items, blue, green, red) => setColorTag(items, "4c" /* color4 */, blue, green, red);
var setAlpha = (items, newValue) => setSingleValueTag(items, "alpha" /* alpha */, newValue);
var setAlpha1 = (items, newValue) => setSingleValueTag(items, "1a" /* alpha1 */, newValue);
var setAlpha2 = (items, newValue) => setSingleValueTag(items, "2a" /* alpha2 */, newValue);
var setAlpha3 = (items, newValue) => setSingleValueTag(items, "3a" /* alpha3 */, newValue);
var setAlpha4 = (items, newValue) => setSingleValueTag(items, "4a" /* alpha4 */, newValue);
var setBlur = (items, newValue) => setSingleValueTag(items, "blur" /* blur */, newValue);
var setBord = (items, newValue) => setSingleValueTag(items, "bord" /* bord */, newValue);
var setXbord = (items, newValue) => setSingleValueTag(items, "xbord" /* xbord */, newValue);
var setYbord = (items, newValue) => setSingleValueTag(items, "ybord" /* ybord */, newValue);
var setFax = (items, newValue) => setSingleValueTag(items, "fax" /* fax */, newValue);
var setFay = (items, newValue) => setSingleValueTag(items, "fay" /* fay */, newValue);
var setFscx = (items, newValue) => setSingleValueTag(items, "fscx" /* fscx */, newValue);
var setFscy = (items, newValue) => setSingleValueTag(items, "fscy" /* fscy */, newValue);
var setFsp = (items, newValue) => setSingleValueTag(items, "fsp" /* fsp */, newValue);
function setFe(items, encodingId) {
  const defaultTag = { name: "fe" /* fe */, encodingId };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated)
    tag.encodingId = encodingId;
  return tag;
}
function setFn(items, font) {
  const defaultTag = { name: "fn" /* fn */, font };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated)
    tag.font = font;
  return tag;
}
var setKLowerCase = (items, newValue) => setSingleValueTag(items, "k" /* kLowerCase */, newValue);
var setKUpperCase = (items, newValue) => setSingleValueTag(items, "K" /* kUpperCase */, newValue);
var setKf = (items, newValue) => setSingleValueTag(items, "kf" /* kf */, newValue);
var setKo = (items, newValue) => setSingleValueTag(items, "ko" /* ko */, newValue);
var setP = (items, newValue) => setSingleValueTag(items, "p" /* p */, newValue);
var setPbo = (items, newValue) => setSingleValueTag(items, "pbo" /* pbo */, newValue);
var setQ = (items, newValue) => setSingleValueTag(items, "q" /* q */, newValue);
var setS = (items, newValue) => setSingleValueTag(items, "s" /* s */, newValue);
var setShad = (items, newValue) => setSingleValueTag(items, "shad" /* shad */, newValue);
var setXshad = (items, newValue) => setSingleValueTag(items, "xshad" /* xshad */, newValue);
var setYshad = (items, newValue) => setSingleValueTag(items, "yshad" /* yshad */, newValue);
var setU = (items, newValue) => setSingleValueTag(items, "u" /* u */, newValue);
var setBe = (items, newValue) => setSingleValueTag(items, "be" /* be */, newValue);
var setFs = (items, newValue) => setSingleValueTag(items, "fs" /* fs */, newValue);
var setFr = (items, newValue) => setSingleValueTag(items, "fr" /* fr */, newValue);
var setFrx = (items, newValue) => setSingleValueTag(items, "frx" /* frx */, newValue);
var setFry = (items, newValue) => setSingleValueTag(items, "fry" /* fry */, newValue);
var setFrz = (items, newValue) => setSingleValueTag(items, "frz" /* frz */, newValue);
var setI = (items, newValue) => setSingleValueTag(items, "i" /* i */, newValue);
function setR(items, style) {
  const defaultTag = { name: "r" /* r */, style };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated)
    tag.style = style;
  return tag;
}
function setPos(items, x, y) {
  const defaultTag = { name: "pos" /* pos */, x, y };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated) {
    tag.x = x;
    tag.y = y;
  }
  return tag;
}
function setOrg(items, x, y) {
  const defaultTag = { name: "org" /* org */, x, y };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated) {
    tag.x = x;
    tag.y = y;
  }
  return tag;
}
function setFad(items, fadeIn, fadeOut) {
  const defaultTag = { name: "fad" /* fad */, in: fadeIn, out: fadeOut };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated) {
    tag.in = fadeIn;
    tag.out = fadeOut;
  }
  return tag;
}
function setFade(items, alpha1, alpha2, alpha3, t1, t2, t3, t4) {
  const defaultTag = { name: "fade" /* fade */, alpha1, alpha2, alpha3, t1, t2, t3, t4 };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated) {
    tag.alpha1 = alpha1;
    tag.alpha2 = alpha2;
    tag.alpha3 = alpha3;
    tag.t1 = t1;
    tag.t2 = t2;
    tag.t3 = t3;
    tag.t4 = t4;
  }
  return tag;
}
function setClipRect(items, x1, y1, x2, y2) {
  const newTag = { name: "clip" /* clip */, type: "rect", x1, y1, x2, y2 };
  const fx = getOrAddEffect(items);
  updateOrAddTag(fx.tags, newTag);
  return newTag;
}
function setClipVector(items, commands, scale = null) {
  const newTag = { name: "clip" /* clip */, type: "vector", commands, scale };
  const fx = getOrAddEffect(items);
  updateOrAddTag(fx.tags, newTag);
  return newTag;
}
function setClip(items, drawCommands) {
  return setClipVector(items, drawCommands);
}
function setIclipRect(items, x1, y1, x2, y2) {
  const newTag = { name: "iclip" /* iclip */, type: "rect", x1, y1, x2, y2 };
  const fx = getOrAddEffect(items);
  updateOrAddTag(fx.tags, newTag);
  return newTag;
}
function setIclipVector(items, commands, scale = null) {
  const newTag = { name: "iclip" /* iclip */, type: "vector", commands, scale };
  const fx = getOrAddEffect(items);
  updateOrAddTag(fx.tags, newTag);
  return newTag;
}
function setIclip(items, drawCommands) {
  return setIclipVector(items, drawCommands);
}
function getOrAddEffect(items) {
  let fx = items.find((item) => item.name === "effect");
  if (fx == null) {
    fx = { name: "effect", tags: [] };
    items.unshift(fx);
  }
  return fx;
}
function updateOrAddTag(tags, newTag) {
  const index = tags.findIndex((tag) => tag.name === newTag.name);
  if (index === -1) {
    tags.push(newTag);
  } else {
    tags[index] = newTag;
  }
}
function setMove(items, x1, y1, x2, y2, t1 = null, t2 = null) {
  const defaultTag = { name: "move" /* move */, x1, y1, x2, y2, t1, t2 };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated) {
    tag.x1 = x1;
    tag.y1 = y1;
    tag.x2 = x2;
    tag.y2 = y2;
    tag.t1 = t1;
    tag.t2 = t2;
  }
  return tag;
}
function setT(items, tags, accel = null, t1 = null, t2 = null) {
  const defaultTag = { name: "t" /* t */, t1, t2, accel, tags };
  const [updated, tag] = setTag(items, defaultTag.name, defaultTag);
  if (!updated) {
    tag.t1 = t1;
    tag.t2 = t2;
    tag.accel = accel;
    tag.tags = tags;
  }
  return tag;
}
function setTag(items, tagName, defaultTag) {
  const fx = items.find((item) => item.name == "effect");
  if (fx?.name != "effect") {
    items.unshift({
      name: "effect",
      tags: [defaultTag]
    });
    return [true, defaultTag];
  }
  const tag = fx.tags.find((tag) => tag.name == tagName);
  if (tag?.name != tagName) {
    fx.tags.push(defaultTag);
    return [true, defaultTag];
  }
  return [false, tag];
}
function removeTag(items, tagName) {
  const fx = items.find((item) => item.name == "effect");
  if (fx?.name != "effect") {
    return;
  }
  const index = fx.tags.findIndex((tag) => tag.name === tagName);
  if (index < 0) {
    return;
  }
  fx.tags.splice(index, 1);
}
function removeAllTags(items, tagName) {
  for (const item of items) {
    if (item.name === "effect") {
      item.tags = item.tags.filter((tag) => tag.name !== tagName);
    }
  }
}
export {
  ASSFileToString,
  Alignment,
  Alignments,
  AttachedFontToString,
  AttachedGraphicToString,
  DrawingCommandName,
  DrawingCommandNames,
  Encoding,
  Encodings,
  LINE_TYPE_COMMENT,
  LINE_TYPE_DIALOGUE,
  ProjectGarbagePropertyActiveLine,
  ProjectGarbagePropertyAudioFile,
  ProjectGarbagePropertyAutomationScripts,
  ProjectGarbagePropertyExportEncoding,
  ProjectGarbagePropertyExportFilters,
  ProjectGarbagePropertyKeyframesFile,
  ProjectGarbagePropertyLastStyleStorage,
  ProjectGarbagePropertyScrollPosition,
  ProjectGarbagePropertyTimecodesFile,
  ProjectGarbagePropertyVideoARMode,
  ProjectGarbagePropertyVideoARValue,
  ProjectGarbagePropertyVideoFile,
  ProjectGarbagePropertyVideoPosition,
  ProjectGarbagePropertyVideoZoomPercent,
  ScriptInfoPropertyOriginalEditing,
  ScriptInfoPropertyOriginalScript,
  ScriptInfoPropertyOriginalTiming,
  ScriptInfoPropertyOriginalTranslation,
  ScriptInfoPropertyPlayResX,
  ScriptInfoPropertyPlayResY,
  ScriptInfoPropertyScaledBorderAndShadow,
  ScriptInfoPropertyScriptType,
  ScriptInfoPropertyScriptUpdatedBy,
  ScriptInfoPropertySynchPoint,
  ScriptInfoPropertyTitle,
  ScriptInfoPropertyUpdateDetails,
  ScriptInfoPropertyWrapStyle,
  ScriptInfoPropertyYCbCrMatrix,
  TagName,
  adjustTimeOverplus,
  calculateLineDurationInSeconds,
  colorBGRFromHex,
  contentEffectToString,
  contentsToString,
  drawingCommandsToString,
  findA,
  findAllTags,
  findAlpha,
  findAlpha1,
  findAlpha2,
  findAlpha3,
  findAlpha4,
  findAn,
  findB,
  findBe,
  findBlur,
  findBord,
  findClip,
  findColor,
  findColor1,
  findColor2,
  findColor3,
  findColor4,
  findFad,
  findFade,
  findFax,
  findFay,
  findFe,
  findFn,
  findFr,
  findFrx,
  findFry,
  findFrz,
  findFs,
  findFscx,
  findFscy,
  findFsp,
  findI,
  findIclip,
  findKLowerCase,
  findKUpperCase,
  findKf,
  findKo,
  findMove,
  findOrg,
  findP,
  findPbo,
  findPos,
  findQ,
  findR,
  findS,
  findShad,
  findT,
  findU,
  findXbord,
  findXshad,
  findYbord,
  findYshad,
  forEachTag,
  generateDefaultASSFile,
  generateDefaultLine,
  generateDefaultSectionEvents,
  generateDefaultSectionScriptInfo,
  generateDefaultSectionStyles,
  generateDefaultStyle,
  hexToNumber,
  interpolate,
  isRomajiWord,
  itemsToTags,
  lineToString,
  mergeColorWithAlpha,
  mergeNeighboringEffects,
  newProjectGarbage,
  newScriptInfo,
  newSectionEvents,
  newSectionExtraData,
  newSectionFonts,
  newSectionGraphics,
  newSectionStyles,
  numberToHex,
  optimizeContent,
  optimizeTags,
  parseASSFile,
  parseColorBGR,
  parseContent,
  parseDrawingCommands,
  parseLine,
  parseStyle,
  parseTagT,
  parseTags,
  parseTime,
  removeAllTags,
  removeTag,
  secondsToTime,
  sectionEventsToString,
  sectionExtraDataToString,
  sectionFontsToString,
  sectionGraphicsToString,
  sectionProjectGarbageToString,
  sectionScriptInfoToString,
  sectionStylesToString,
  setA,
  setAlpha,
  setAlpha1,
  setAlpha2,
  setAlpha3,
  setAlpha4,
  setAn,
  setB,
  setBe,
  setBlur,
  setBord,
  setClip,
  setClipRect,
  setClipVector,
  setColor,
  setColor1,
  setColor2,
  setColor3,
  setColor4,
  setFad,
  setFade,
  setFax,
  setFay,
  setFe,
  setFn,
  setFr,
  setFrx,
  setFry,
  setFrz,
  setFs,
  setFscx,
  setFscy,
  setFsp,
  setI,
  setIclip,
  setIclipRect,
  setIclipVector,
  setKLowerCase,
  setKUpperCase,
  setKf,
  setKo,
  setMove,
  setOrg,
  setP,
  setPbo,
  setPos,
  setQ,
  setR,
  setS,
  setShad,
  setT,
  setTag,
  setU,
  setXbord,
  setXshad,
  setYbord,
  setYshad,
  splitSyllabes,
  styleToString,
  subtractTimes,
  sumTimes,
  tagToString,
  tagsToItems,
  timeToSeconds,
  timeToString,
  truncate,
  truncateNumberTags,
  tryParseASSFile
};

//# debugId=636D4120D2BDA87A64756E2164756E21
