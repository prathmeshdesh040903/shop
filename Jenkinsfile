pipeline {
    agent any

    environment {
        EC2_HOST = '172.31.14.124'
        EC2_USER = 'ec2-user'
        APP_DIR  = '/opt/shop'
    }

    stages {
        stage('Install dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Test') {
            steps {
                sh 'npm test'
            }
        }

        stage('Deploy to EC2') {
            steps {
                sshagent(credentials: ['ec2-ssh-key']) {
                    sh '''
                        rsync -az --delete --exclude node_modules --exclude .git \
                            -e "ssh -o StrictHostKeyChecking=yes" \
                            ./ ${EC2_USER}@${EC2_HOST}:${APP_DIR}/

                        ssh ${EC2_USER}@${EC2_HOST} "cd ${APP_DIR} && npm install --omit=dev && sudo systemctl restart shop"
                    '''
                }
            }
        }
    }

    post {
        success { echo 'Deployed successfully!' }
        failure { echo 'Build or deployment failed. Check the console output.' }
    }
}