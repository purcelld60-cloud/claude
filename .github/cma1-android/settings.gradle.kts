// Projeto de build do APK do Caio Murder Adventure 1. O código do app (GameActivity, manifesto e ícone)
// é o da pasta android/ do repositório purcelld70-dev/O-reeis; o workflow copia tudo para app/src/main na hora.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "CMA1"
include(":app")
