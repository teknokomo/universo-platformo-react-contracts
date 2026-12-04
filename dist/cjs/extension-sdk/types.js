"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXECUTION_TARGETS = exports.EXTENSION_SDK_API_VERSION = void 0;
const compilation_js_1 = require("../modules/compilation.js");
exports.EXTENSION_SDK_API_VERSION = compilation_js_1.DEFAULT_MODULE_SDK_API_VERSION;
exports.EXECUTION_TARGETS = ['server', 'client', 'server_and_client'];
