pipeline {
    agent any

    parameters {
        booleanParam(
            name: 'DEPLOY_TO_K8S',
            defaultValue: false,
            description: 'Bật sau khi đã tạo DB library_simple và library-secret trong lbquang-ns'
        )
    }

    environment {
        AWS_REGION    = 'ap-southeast-1'
        ECR_REGISTRY  = '040954566426.dkr.ecr.ap-southeast-1.amazonaws.com'
        ECR_REPO      = '040954566426.dkr.ecr.ap-southeast-1.amazonaws.com/do2606/lbquang'
        K8S_NAMESPACE = 'lbquang-ns'
        HELM_RELEASE  = 'digital-library'
        BACKEND_TAG   = "library-backend-${env.BUILD_NUMBER}"
        FRONTEND_TAG  = "library-frontend-${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    set -e
                    docker build -t "${ECR_REPO}:${BACKEND_TAG}" -t "${ECR_REPO}:library-backend" ./backend
                    docker build --build-arg VITE_API_URL=/api \
                        -t "${ECR_REPO}:${FRONTEND_TAG}" -t "${ECR_REPO}:library-frontend" ./frontend
                '''
            }
        }

        stage('Push to Amazon ECR') {
            steps {
                sh '''
                    set -e
                    aws ecr get-login-password --region "${AWS_REGION}" | \
                        docker login --username AWS --password-stdin "${ECR_REGISTRY}"
                    docker push "${ECR_REPO}:${BACKEND_TAG}"
                    docker push "${ECR_REPO}:library-backend"
                    docker push "${ECR_REPO}:${FRONTEND_TAG}"
                    docker push "${ECR_REPO}:library-frontend"
                '''
            }
        }

        stage('Deploy to EKS (Helm)') {
            when {
                expression { return params.DEPLOY_TO_K8S }
            }
            steps {
                sh '''
                    set -e
                    helm upgrade --install "${HELM_RELEASE}" ./helm/digital-library \
                        --namespace "${K8S_NAMESPACE}" \
                        --set backend.image.tag="${BACKEND_TAG}" \
                        --set frontend.image.tag="${FRONTEND_TAG}"
                    kubectl rollout status deployment/library-backend -n "${K8S_NAMESPACE}" --timeout=180s
                    kubectl rollout status deployment/library-frontend -n "${K8S_NAMESPACE}" --timeout=180s
                '''
            }
        }
    }

    post {
        always {
            sh '''
                docker image rm "${ECR_REPO}:${BACKEND_TAG}" "${ECR_REPO}:library-backend" \
                    "${ECR_REPO}:${FRONTEND_TAG}" "${ECR_REPO}:library-frontend" 2>/dev/null || true
                docker image prune -f || true
            '''
        }
    }
}
