export const MODULE_ATTACHMENT_KINDS = ['metahub', 'object', 'hub', 'set', 'enumeration', 'page', 'ledger', 'component', 'general'];
export const MODULE_ROLES = ['module', 'lifecycle', 'widget', 'library'];
export const MODULE_SOURCE_KINDS = ['embedded', 'external', 'visual'];
export const MODULE_CAPABILITIES = [
    'records.read',
    'records.write',
    'metadata.read',
    'rpc.client',
    'lifecycle',
    'posting',
    'ledger.read',
    'ledger.write'
];
export const MODULE_METHOD_TARGETS = ['server', 'client', 'server_and_client'];
export const MODULE_LIFECYCLE_EVENTS = [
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
export const DEFAULT_MODULE_SDK_API_VERSION = '0.1.0';
export const SUPPORTED_MODULE_SDK_API_VERSIONS = [DEFAULT_MODULE_SDK_API_VERSION];
export const METAHUB_PACKAGE_RUNTIME_TARGETS = ['server', 'client'];
