plugins {
    id("com.android.application")
}

// Pacote, versão e SDKs iguais aos do AndroidManifest.xml do O-reeis (o workflow passa a versão lida de lá).
val appVersionName = (findProperty("versionName") as String?) ?: "01.212.05"
val appVersionCode = ((findProperty("versionCode") as String?) ?: "10").toInt()

android {
    namespace = "br.cadi.fnac"
    compileSdk = 35

    defaultConfig {
        applicationId = "br.cadi.fnac"
        minSdk = 26
        targetSdk = 35
        versionCode = appVersionCode
        versionName = appVersionName
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            // Sem keystore: o APK sai assinado com a chave de debug e instala direto ("Instalar apps desconhecidos").
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    androidResources {
        // texturas, modelo e fontes já vêm comprimidos
        noCompress += listOf("jpg", "webp", "glb", "zip", "woff2", "png")
    }

    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
}
