// Weinprobe – Build bei jedem Push; auf dem Server wird nur von Hand ausgerollt ("Build with Parameters" → AKTION).
//
// Jeder Lauf: Image bauen (dabei laufen die Tests, ein roter Test bricht ab) und einmal probehalber starten.
// AKTION ausrollen (nur Branch main): den Container weinprobe durch das neue Image ersetzen.
// VERSION: ein früher ausgerolltes Image statt des aktuellen Stands (Rollback), dann ohne Bauen.
// Die Daten (Gäste, Bewertungen) liegen im Volume weinprobe-data und überstehen jedes Ausrollen.

pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '30'))
    timeout(time: 30, unit: 'MINUTES')
  }

  parameters {
    choice(name: 'AKTION', choices: ['testen', 'ausrollen'],
           description: 'testen: nur bauen und probehalber starten (so läuft auch jeder Push). ' +
                        'ausrollen: danach den Container weinprobe ersetzen. Ausrollen nur auf main.')
    string(name: 'VERSION', defaultValue: '', trim: true,
           description: 'Leer: aktueller Stand. Für ein Rollback eine früher ausgerollte Version ' +
                        '(Liste im Log jedes Laufs unter „Ausgerollte Versionen“), dann ohne Bauen.')
  }

  environment {
    IMAGE_NAME = 'weinprobe'
    CONTAINER  = 'weinprobe'       // laufender Container
    HOST_PORT  = '26185'           // auf diesen Port zeigt der Proxy
    VOLUME     = 'weinprobe-data'  // Zustand der App (/data im Container)
    PUBLIC_URL = 'https://weinprobe.volodko.tech'  // über den Proxy (HTTPS)
  }

  stages {
    stage('Vorbereiten') {
      steps {
        script {
          def action = params.AKTION ?: 'testen'  // erster Lauf nach einer Änderung der Parameter: noch leer
          if (action != 'testen' && (env.BRANCH_NAME ?: 'main') != 'main') {
            error("„${action}“ geht nur auf Branch main.")
          }
          env.ACTION = action

          sh '''
            echo "Ausgerollte Versionen:"
            docker image ls "$IMAGE_NAME" --format "  {{.Tag}}  ({{.CreatedSince}})" | grep -v "<none>" || true
          '''
          if (params.VERSION) {
            if (action == 'testen') {
              error('VERSION nur zusammen mit ausrollen.')
            }
            if (!(params.VERSION ==~ /[A-Za-z0-9._-]+/)) {
              error("VERSION „${params.VERSION}“: bitte einen Namen aus der Liste oben.")
            }
            env.APP_VERSION = params.VERSION
            env.BUILD_IMAGE = 'false'
            def missing = sh(script: 'docker image inspect "$IMAGE_NAME:$APP_VERSION" > /dev/null 2>&1',
                             returnStatus: true)
            if (missing != 0) {
              error("Version ${params.VERSION} gibt es auf dem Server nicht; die vorhandenen stehen oben.")
            }
          } else {
            // Tag des Images, z. B. v1.0-3-gabc1234 oder abc1234 (ohne Tags im Repo)
            env.APP_VERSION = sh(script: 'git describe --tags --always 2>/dev/null || echo "b$BUILD_NUMBER"',
                                 returnStdout: true).trim()
            env.BUILD_IMAGE = 'true'
          }
          env.CI_NAME = "weinprobe-ci-${env.BUILD_TAG}".toLowerCase().replaceAll('[^a-z0-9_.-]', '-')
          currentBuild.description = env.APP_VERSION + (action == 'testen' ? '' : " → ${action}")
        }
        echo "Version ${env.APP_VERSION}, Aktion: ${env.ACTION}"
      }
    }

    stage('Image bauen') {
      when { expression { env.BUILD_IMAGE == 'true' } }
      steps {
        // Die Tests laufen im Dockerfile (RUN node --test); ein roter Test bricht hier ab.
        sh 'docker build --build-arg APP_VERSION="$APP_VERSION" -t "$IMAGE_NAME:$APP_VERSION" .'
      }
    }

    stage('Probelauf') {
      when { expression { env.BUILD_IMAGE == 'true' } }
      steps {
        // Wegwerf-Container ohne Port und ohne das echte Volume: startet das Image und antwortet api/health?
        sh 'docker run -d --name "$CI_NAME" "$IMAGE_NAME:$APP_VERSION"'
        script { checkHealth(env.CI_NAME) }
      }
      post {
        always {
          sh 'docker rm -f -v "$CI_NAME" > /dev/null 2>&1 || true'
        }
      }
    }

    stage('Ausrollen') {
      when { expression { env.ACTION == 'ausrollen' } }
      steps {
        sh '''
          docker rm -f "$CONTAINER" 2>/dev/null || true
          docker run -d \
            --name "$CONTAINER" \
            --restart unless-stopped \
            -p "$HOST_PORT:26185" \
            -v "$VOLUME:/data" \
            "$IMAGE_NAME:$APP_VERSION"
        '''
        script {
          env.DEPLOYED = 'true'
          checkHealth(env.CONTAINER)
        }
        // Nur zur Info: Kommt man über Proxy und DNS an die neue Version? Scheitert das, bricht der Build nicht ab.
        sh '''
          if out=$(docker exec "$CONTAINER" wget -qO- -T 10 "$PUBLIC_URL/api/health" 2>&1); then
            echo "Über $PUBLIC_URL: $out"
          else
            echo "WARNUNG: $PUBLIC_URL/api/health vom Server aus nicht erreichbar: $out"
            echo "Proxy und DNS im Browser prüfen."
          fi
        '''
        echo "Weinprobe ${env.APP_VERSION} läuft auf Port ${env.HOST_PORT}, öffentlich unter ${env.PUBLIC_URL}."
      }
    }
  }

  post {
    always {
      script {
        // Selbst gebaute, nicht ausgerollte Images nicht sammeln. Ohne -f: ein Image, mit dem gerade ein
        // Container läuft, bleibt stehen.
        if (env.BUILD_IMAGE == 'true' && env.DEPLOYED != 'true' && env.APP_VERSION) {
          sh 'docker image rm "$IMAGE_NAME:$APP_VERSION" > /dev/null 2>&1 || true'
        }
      }
    }
  }
}

// Fragt api/health im Container ab (docker exec, kein Port nötig) und prüft, dass die erwartete Version läuft.
def checkHealth(String container) {
  withEnv(["CHECK_CONTAINER=${container}"]) {
    sh '''
      for i in $(seq 1 15); do
        if out=$(docker exec "$CHECK_CONTAINER" wget -qO- http://127.0.0.1:26185/api/health 2>/dev/null); then
          echo "$out"
          case "$out" in
            *"\\"build\\":\\"$APP_VERSION\\""*) exit 0 ;;
          esac
          echo "Antwortet, aber nicht mit Version $APP_VERSION."
          exit 1
        fi
        sleep 2
      done
      echo "Keine Antwort von api/health nach 30 s."
      docker logs "$CHECK_CONTAINER" || true
      exit 1
    '''
  }
}
