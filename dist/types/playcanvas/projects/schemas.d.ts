import { z } from 'zod';
export declare const playCanvasProjectSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<"1">;
    id: z.ZodString;
    codename: z.ZodObject<{
        _schema: z.ZodLiteral<"1">;
        _primary: z.ZodString;
        locales: z.ZodRecord<z.ZodString, z.ZodObject<{
            version: z.ZodNumber;
            isActive: z.ZodBoolean;
            createdAt: z.ZodString;
            updatedAt: z.ZodString;
            content: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    displayName: z.ZodObject<{
        _schema: z.ZodLiteral<"1">;
        _primary: z.ZodString;
        locales: z.ZodRecord<z.ZodString, z.ZodObject<{
            version: z.ZodNumber;
            isActive: z.ZodBoolean;
            createdAt: z.ZodString;
            updatedAt: z.ZodString;
            content: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    description: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        _schema: z.ZodLiteral<"1">;
        _primary: z.ZodString;
        locales: z.ZodRecord<z.ZodString, z.ZodObject<{
            version: z.ZodNumber;
            isActive: z.ZodBoolean;
            createdAt: z.ZodString;
            updatedAt: z.ZodString;
            content: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>>;
    packageRef: z.ZodObject<{
        packageName: z.ZodLiteral<"@universo-react/playcanvas-editor-frontend">;
        version: z.ZodNullable<z.ZodString>;
        compatibilityStatus: z.ZodEnum<{
            compatible: "compatible";
            needsMigration: "needsMigration";
            unsupported: "unsupported";
            blocked: "blocked";
        }>;
        compatibilityNotes: z.ZodOptional<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>;
    }, z.core.$strip>;
    settings: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
    defaultSceneId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    publicationConfig: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
}, z.core.$strip>;
export declare const playCanvasRuntimeManifestSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<"1">;
    projectId: z.ZodString;
    sceneId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    checksum: z.ZodString;
    assets: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            scene: "scene";
            script: "script";
            generatedScript: "generatedScript";
            texture: "texture";
            cubemap: "cubemap";
            material: "material";
            model: "model";
            audio: "audio";
            json: "json";
            text: "text";
            css: "css";
            html: "html";
            shader: "shader";
            folder: "folder";
            other: "other";
        }>;
        name: z.ZodString;
        url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        mime: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, z.core.$strip>>;
    scripts: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        scriptName: z.ZodString;
        scriptKind: z.ZodEnum<{
            esm: "esm";
            classic: "classic";
        }>;
        artifactUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        artifactHash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        moduleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        moduleCodename: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        attributes: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
        attributeValues: z.ZodOptional<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>;
        sceneEntityStableId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    metadata: z.ZodOptional<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>;
}, z.core.$strip>;
export declare const playCanvasSceneSchema: z.ZodObject<{
    id: z.ZodString;
    projectId: z.ZodString;
    codename: z.ZodObject<{
        _schema: z.ZodLiteral<"1">;
        _primary: z.ZodString;
        locales: z.ZodRecord<z.ZodString, z.ZodObject<{
            version: z.ZodNumber;
            isActive: z.ZodBoolean;
            createdAt: z.ZodString;
            updatedAt: z.ZodString;
            content: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    displayName: z.ZodObject<{
        _schema: z.ZodLiteral<"1">;
        _primary: z.ZodString;
        locales: z.ZodRecord<z.ZodString, z.ZodObject<{
            version: z.ZodNumber;
            isActive: z.ZodBoolean;
            createdAt: z.ZodString;
            updatedAt: z.ZodString;
            content: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    payloadSchemaVersion: z.ZodString;
    payload: z.ZodOptional<z.ZodNullable<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>>;
    payloadFile: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        provider: z.ZodString;
        root: z.ZodLiteral<"playcanvas-projects">;
        path: z.ZodString;
        hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
            "application/json": "application/json";
            "text/javascript": "text/javascript";
            "application/javascript": "application/javascript";
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/css": "text/css";
            "text/html": "text/html";
            "text/plain": "text/plain";
        }>>>;
        storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodOptional<z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>>;
        snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>>;
    checksum: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sortOrder: z.ZodNumber;
    publish: z.ZodBoolean;
}, z.core.$strip>;
export declare const playCanvasAssetSchema: z.ZodObject<{
    id: z.ZodString;
    projectId: z.ZodString;
    stableAssetId: z.ZodString;
    type: z.ZodEnum<{
        scene: "scene";
        script: "script";
        generatedScript: "generatedScript";
        texture: "texture";
        cubemap: "cubemap";
        material: "material";
        model: "model";
        audio: "audio";
        json: "json";
        text: "text";
        css: "css";
        html: "html";
        shader: "shader";
        folder: "folder";
        other: "other";
    }>;
    name: z.ZodString;
    virtualPath: z.ZodArray<z.ZodString>;
    file: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        provider: z.ZodString;
        root: z.ZodLiteral<"playcanvas-projects">;
        path: z.ZodString;
        hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
            "application/json": "application/json";
            "text/javascript": "text/javascript";
            "application/javascript": "application/javascript";
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/css": "text/css";
            "text/html": "text/html";
            "text/plain": "text/plain";
        }>>>;
        storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodOptional<z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>>;
        snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>>;
    metadata: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
    publish: z.ZodBoolean;
}, z.core.$strip>;
export declare const playCanvasScriptAssetSchema: z.ZodObject<{
    id: z.ZodString;
    assetId: z.ZodString;
    moduleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    moduleCodename: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    moduleSourcePath: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    scriptName: z.ZodString;
    scriptKind: z.ZodEnum<{
        esm: "esm";
        classic: "classic";
    }>;
    parsedAttributes: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
    parseStatus: z.ZodEnum<{
        ready: "ready";
        missing: "missing";
        checksumMismatch: "checksumMismatch";
        unsupportedType: "unsupportedType";
        deferredProvider: "deferredProvider";
        regenerable: "regenerable";
        publishBlocking: "publishBlocking";
    }>;
    parseDiagnostics: z.ZodOptional<z.ZodNullable<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>>;
}, z.core.$strip>;
export declare const playCanvasSceneScriptBindingSchema: z.ZodObject<{
    id: z.ZodString;
    sceneId: z.ZodString;
    sceneEntityStableId: z.ZodString;
    scriptAssetId: z.ZodString;
    scriptName: z.ZodString;
    attributeValues: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
    bindingSchemaVersion: z.ZodString;
    platformoEntityId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sortOrder: z.ZodNumber;
    enabled: z.ZodBoolean;
}, z.core.$strip>;
export declare const playCanvasGeneratedArtifactSchema: z.ZodObject<{
    id: z.ZodString;
    scriptAssetId: z.ZodString;
    sourceModuleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sourceModuleCodename: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sourceModulePath: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sourceChecksum: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    outputFile: z.ZodObject<{
        provider: z.ZodString;
        root: z.ZodLiteral<"playcanvas-projects">;
        path: z.ZodString;
        hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
            "application/json": "application/json";
            "text/javascript": "text/javascript";
            "application/javascript": "application/javascript";
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/css": "text/css";
            "text/html": "text/html";
            "text/plain": "text/plain";
        }>>>;
        storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodOptional<z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>>;
        snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>;
    scriptName: z.ZodString;
    moduleExportName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    scriptKind: z.ZodEnum<{
        esm: "esm";
        classic: "classic";
    }>;
    parseStatus: z.ZodEnum<{
        ready: "ready";
        missing: "missing";
        checksumMismatch: "checksumMismatch";
        unsupportedType: "unsupportedType";
        deferredProvider: "deferredProvider";
        regenerable: "regenerable";
        publishBlocking: "publishBlocking";
    }>;
    generatedAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    parsedAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
export declare const playCanvasSourceFileSchema: z.ZodObject<{
    id: z.ZodString;
    projectId: z.ZodString;
    stableSourceFileId: z.ZodString;
    name: z.ZodString;
    virtualPath: z.ZodArray<z.ZodString>;
    file: z.ZodObject<{
        provider: z.ZodString;
        root: z.ZodLiteral<"playcanvas-projects">;
        path: z.ZodString;
        hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
            "application/json": "application/json";
            "text/javascript": "text/javascript";
            "application/javascript": "application/javascript";
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/css": "text/css";
            "text/html": "text/html";
            "text/plain": "text/plain";
        }>>>;
        storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodOptional<z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>>;
        snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>;
    scriptKind: z.ZodEnum<{
        esm: "esm";
        classic: "classic";
    }>;
    checksum: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    parsedAttributes: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
    parseStatus: z.ZodEnum<{
        ready: "ready";
        missing: "missing";
        checksumMismatch: "checksumMismatch";
        unsupportedType: "unsupportedType";
        deferredProvider: "deferredProvider";
        regenerable: "regenerable";
        publishBlocking: "publishBlocking";
    }>;
    parseDiagnostics: z.ZodOptional<z.ZodNullable<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>>;
    publish: z.ZodBoolean;
}, z.core.$strip>;
export declare const playCanvasProjectSnapshotSectionSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    projects: z.ZodArray<z.ZodObject<{
        schemaVersion: z.ZodLiteral<"1">;
        id: z.ZodString;
        codename: z.ZodObject<{
            _schema: z.ZodLiteral<"1">;
            _primary: z.ZodString;
            locales: z.ZodRecord<z.ZodString, z.ZodObject<{
                version: z.ZodNumber;
                isActive: z.ZodBoolean;
                createdAt: z.ZodString;
                updatedAt: z.ZodString;
                content: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>;
        displayName: z.ZodObject<{
            _schema: z.ZodLiteral<"1">;
            _primary: z.ZodString;
            locales: z.ZodRecord<z.ZodString, z.ZodObject<{
                version: z.ZodNumber;
                isActive: z.ZodBoolean;
                createdAt: z.ZodString;
                updatedAt: z.ZodString;
                content: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>;
        description: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            _schema: z.ZodLiteral<"1">;
            _primary: z.ZodString;
            locales: z.ZodRecord<z.ZodString, z.ZodObject<{
                version: z.ZodNumber;
                isActive: z.ZodBoolean;
                createdAt: z.ZodString;
                updatedAt: z.ZodString;
                content: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>>>;
        packageRef: z.ZodObject<{
            packageName: z.ZodLiteral<"@universo-react/playcanvas-editor-frontend">;
            version: z.ZodNullable<z.ZodString>;
            compatibilityStatus: z.ZodEnum<{
                compatible: "compatible";
                needsMigration: "needsMigration";
                unsupported: "unsupported";
                blocked: "blocked";
            }>;
            compatibilityNotes: z.ZodOptional<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>;
        }, z.core.$strip>;
        settings: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
        defaultSceneId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        publicationConfig: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
    }, z.core.$strip>>;
    scenes: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        projectId: z.ZodString;
        codename: z.ZodObject<{
            _schema: z.ZodLiteral<"1">;
            _primary: z.ZodString;
            locales: z.ZodRecord<z.ZodString, z.ZodObject<{
                version: z.ZodNumber;
                isActive: z.ZodBoolean;
                createdAt: z.ZodString;
                updatedAt: z.ZodString;
                content: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>;
        displayName: z.ZodObject<{
            _schema: z.ZodLiteral<"1">;
            _primary: z.ZodString;
            locales: z.ZodRecord<z.ZodString, z.ZodObject<{
                version: z.ZodNumber;
                isActive: z.ZodBoolean;
                createdAt: z.ZodString;
                updatedAt: z.ZodString;
                content: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strip>;
        payloadSchemaVersion: z.ZodString;
        payload: z.ZodOptional<z.ZodNullable<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>>;
        payloadFile: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            provider: z.ZodString;
            root: z.ZodLiteral<"playcanvas-projects">;
            path: z.ZodString;
            hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
                "application/json": "application/json";
                "text/javascript": "text/javascript";
                "application/javascript": "application/javascript";
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "text/css": "text/css";
                "text/html": "text/html";
                "text/plain": "text/plain";
            }>>>;
            storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            status: z.ZodOptional<z.ZodEnum<{
                ready: "ready";
                missing: "missing";
                checksumMismatch: "checksumMismatch";
                unsupportedType: "unsupportedType";
                deferredProvider: "deferredProvider";
                regenerable: "regenerable";
                publishBlocking: "publishBlocking";
            }>>;
            snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>>>;
        checksum: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sortOrder: z.ZodNumber;
        publish: z.ZodBoolean;
    }, z.core.$strip>>;
    assets: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        projectId: z.ZodString;
        stableAssetId: z.ZodString;
        type: z.ZodEnum<{
            scene: "scene";
            script: "script";
            generatedScript: "generatedScript";
            texture: "texture";
            cubemap: "cubemap";
            material: "material";
            model: "model";
            audio: "audio";
            json: "json";
            text: "text";
            css: "css";
            html: "html";
            shader: "shader";
            folder: "folder";
            other: "other";
        }>;
        name: z.ZodString;
        virtualPath: z.ZodArray<z.ZodString>;
        file: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            provider: z.ZodString;
            root: z.ZodLiteral<"playcanvas-projects">;
            path: z.ZodString;
            hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
                "application/json": "application/json";
                "text/javascript": "text/javascript";
                "application/javascript": "application/javascript";
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "text/css": "text/css";
                "text/html": "text/html";
                "text/plain": "text/plain";
            }>>>;
            storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            status: z.ZodOptional<z.ZodEnum<{
                ready: "ready";
                missing: "missing";
                checksumMismatch: "checksumMismatch";
                unsupportedType: "unsupportedType";
                deferredProvider: "deferredProvider";
                regenerable: "regenerable";
                publishBlocking: "publishBlocking";
            }>>;
            snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>>>;
        metadata: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
        publish: z.ZodBoolean;
    }, z.core.$strip>>;
    scriptAssets: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        assetId: z.ZodString;
        moduleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        moduleCodename: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        moduleSourcePath: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        scriptName: z.ZodString;
        scriptKind: z.ZodEnum<{
            esm: "esm";
            classic: "classic";
        }>;
        parsedAttributes: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
        parseStatus: z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>;
        parseDiagnostics: z.ZodOptional<z.ZodNullable<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>>;
    }, z.core.$strip>>;
    sceneScriptBindings: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        sceneId: z.ZodString;
        sceneEntityStableId: z.ZodString;
        scriptAssetId: z.ZodString;
        scriptName: z.ZodString;
        attributeValues: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
        bindingSchemaVersion: z.ZodString;
        platformoEntityId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sortOrder: z.ZodNumber;
        enabled: z.ZodBoolean;
    }, z.core.$strip>>;
    generatedArtifacts: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        scriptAssetId: z.ZodString;
        sourceModuleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sourceModuleCodename: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sourceModulePath: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sourceChecksum: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        outputFile: z.ZodObject<{
            provider: z.ZodString;
            root: z.ZodLiteral<"playcanvas-projects">;
            path: z.ZodString;
            hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
                "application/json": "application/json";
                "text/javascript": "text/javascript";
                "application/javascript": "application/javascript";
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "text/css": "text/css";
                "text/html": "text/html";
                "text/plain": "text/plain";
            }>>>;
            storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            status: z.ZodOptional<z.ZodEnum<{
                ready: "ready";
                missing: "missing";
                checksumMismatch: "checksumMismatch";
                unsupportedType: "unsupportedType";
                deferredProvider: "deferredProvider";
                regenerable: "regenerable";
                publishBlocking: "publishBlocking";
            }>>;
            snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>;
        scriptName: z.ZodString;
        moduleExportName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        scriptKind: z.ZodEnum<{
            esm: "esm";
            classic: "classic";
        }>;
        parseStatus: z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>;
        generatedAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        parsedAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    sourceFiles: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        projectId: z.ZodString;
        stableSourceFileId: z.ZodString;
        name: z.ZodString;
        virtualPath: z.ZodArray<z.ZodString>;
        file: z.ZodObject<{
            provider: z.ZodString;
            root: z.ZodLiteral<"playcanvas-projects">;
            path: z.ZodString;
            hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
                "application/json": "application/json";
                "text/javascript": "text/javascript";
                "application/javascript": "application/javascript";
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "text/css": "text/css";
                "text/html": "text/html";
                "text/plain": "text/plain";
            }>>>;
            storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            status: z.ZodOptional<z.ZodEnum<{
                ready: "ready";
                missing: "missing";
                checksumMismatch: "checksumMismatch";
                unsupportedType: "unsupportedType";
                deferredProvider: "deferredProvider";
                regenerable: "regenerable";
                publishBlocking: "publishBlocking";
            }>>;
            snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>;
        scriptKind: z.ZodEnum<{
            esm: "esm";
            classic: "classic";
        }>;
        checksum: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        parsedAttributes: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
        parseStatus: z.ZodEnum<{
            ready: "ready";
            missing: "missing";
            checksumMismatch: "checksumMismatch";
            unsupportedType: "unsupportedType";
            deferredProvider: "deferredProvider";
            regenerable: "regenerable";
            publishBlocking: "publishBlocking";
        }>;
        parseDiagnostics: z.ZodOptional<z.ZodNullable<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>>;
        publish: z.ZodBoolean;
    }, z.core.$strip>>>;
    runtimeManifests: z.ZodOptional<z.ZodArray<z.ZodObject<{
        schemaVersion: z.ZodLiteral<"1">;
        projectId: z.ZodString;
        sceneId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        checksum: z.ZodString;
        assets: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<{
                scene: "scene";
                script: "script";
                generatedScript: "generatedScript";
                texture: "texture";
                cubemap: "cubemap";
                material: "material";
                model: "model";
                audio: "audio";
                json: "json";
                text: "text";
                css: "css";
                html: "html";
                shader: "shader";
                folder: "folder";
                other: "other";
            }>;
            name: z.ZodString;
            url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            mime: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        }, z.core.$strip>>;
        scripts: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            scriptName: z.ZodString;
            scriptKind: z.ZodEnum<{
                esm: "esm";
                classic: "classic";
            }>;
            artifactUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            artifactHash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            moduleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            moduleCodename: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            attributes: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>;
            attributeValues: z.ZodOptional<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>;
            sceneEntityStableId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>>;
        metadata: z.ZodOptional<z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<import("./json.js").PlayCanvasProjectJsonValue, import("./json.js").PlayCanvasProjectJsonValue>>, unknown>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
