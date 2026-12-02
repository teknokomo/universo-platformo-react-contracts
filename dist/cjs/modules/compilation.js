"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.METAHUB_PACKAGE_RUNTIME_TARGETS = exports.SUPPORTED_MODULE_SDK_API_VERSIONS = exports.DEFAULT_MODULE_SDK_API_VERSION = exports.MODULE_LIFECYCLE_EVENTS = exports.MODULE_METHOD_TARGETS = exports.MODULE_CAPABILITIES = exports.MODULE_SOURCE_KINDS = exports.MODULE_ROLES = exports.MODULE_ATTACHMENT_KINDS = void 0;
exports.MODULE_ATTACHMENT_KINDS = ['metahub', 'object', 'hub', 'set', 'enumeration', 'page', 'ledger', 'component', 'general'];
exports.MODULE_ROLES = ['module', 'lifecycle', 'widget', 'library'];
exports.MODULE_SOURCE_KINDS = ['embedded', 'external', 'visual'];
exports.MODULE_CAPABILITIES = [
    'records.read',
    'records.write',
    'metadata.read',
    'rpc.client',
    'lifecycle',
    'posting',
    'ledger.read',
    'ledger.write'
];
exports.MODULE_METHOD_TARGETS = ['server', 'client', 'server_and_client'];
exports.MODULE_LIFECYCLE_EVENTS = [
    'beforeCreate',
    'afterCreate',
    'beforeUpdate',
    'afterUpdate',
    'beforeDelete',
    'afterDelete',
    'beforeCopy',
    'afterCopy',
    'beforePost',
    'afterPost',
    'beforeUnpost',
    'afterUnpost',
    'beforeVoid',
    'afterVoid'
];
exports.DEFAULT_MODULE_SDK_API_VERSION = '0.1.0';
exports.SUPPORTED_MODULE_SDK_API_VERSIONS = [exports.DEFAULT_MODULE_SDK_API_VERSION];
exports.METAHUB_PACKAGE_RUNTIME_TARGETS = ['server', 'client'];
