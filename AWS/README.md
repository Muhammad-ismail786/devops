# AWS — Amazon Web Services

<p align="center">
  <strong>Learn AWS from fundamentals to real-world cloud infrastructure through practical implementations and DevOps projects.</strong>
</p>

---

## Overview

Amazon Web Services (AWS) is a cloud computing platform that provides services for computing, storage, databases, networking, security, monitoring, and application deployment.

This directory contains structured learning materials, hands-on labs, practical implementations, and real-world projects for learning AWS.

The goal is to understand cloud infrastructure concepts and develop the practical skills required to design, deploy, manage, and troubleshoot applications on AWS.

## Learning Objectives

By completing this learning path, I aim to:

- Understand cloud computing and AWS architecture.
- Work with essential AWS services.
- Create and manage cloud infrastructure.
- Deploy applications on AWS.
- Configure networking and security.
- Manage storage and databases.
- Automate infrastructure using Infrastructure as Code.
- Monitor AWS resources and troubleshoot issues.
- Build practical cloud and DevOps projects.

## AWS Learning Roadmap

### 01. AWS Fundamentals

Learn the basic concepts of cloud computing and AWS.

Topics:

- What is Cloud Computing?
- What is AWS?
- Benefits of Cloud Computing
- AWS Global Infrastructure
- Regions and Availability Zones
- AWS Shared Responsibility Model
- AWS Free Tier and Pricing Basics
- AWS Management Console
- AWS CLI

### 02. Identity and Access Management (IAM)

Learn how to manage identities, permissions, and access to AWS resources.

Topics:

- IAM Users
- IAM Groups
- IAM Roles
- IAM Policies
- Identity-Based Policies
- Resource-Based Policies
- Multi-Factor Authentication (MFA)
- Least Privilege Principle
- IAM Best Practices

### 03. Elastic Compute Cloud (EC2)

Learn how to create and manage virtual machines in AWS.

Topics:

- EC2 Instances
- Instance Types
- Amazon Machine Images (AMI)
- Key Pairs
- Security Groups
- Elastic IP Addresses
- User Data
- Instance Storage
- EC2 Pricing Models
- Connecting to EC2 using SSH

### 04. Virtual Private Cloud (VPC)

Learn how AWS networking works and how to create isolated cloud networks.

Topics:

- VPC Fundamentals
- CIDR Blocks
- Public and Private Subnets
- Route Tables
- Internet Gateway
- NAT Gateway
- Network ACLs
- Security Groups
- VPC Peering
- VPC Endpoints

### 05. Simple Storage Service (S3)

Learn how to store and manage objects in AWS.

Topics:

- S3 Buckets
- Objects and Keys
- Bucket Policies
- IAM Access
- Versioning
- Lifecycle Rules
- Static Website Hosting
- Encryption
- Storage Classes
- Access Control Best Practices

### 06. Elastic Load Balancing and Auto Scaling

Learn how to distribute application traffic and automatically scale infrastructure.

Topics:

- Load Balancing Fundamentals
- Application Load Balancer (ALB)
- Network Load Balancer (NLB)
- Target Groups
- Health Checks
- Auto Scaling Groups
- Launch Templates
- Scaling Policies
- High Availability

### 07. AWS Databases

Understand managed database services available on AWS.

Topics:

- Amazon RDS
- RDS Database Engines
- RDS Backups
- Multi-AZ Deployments
- Read Replicas
- Amazon DynamoDB
- Database Security
- Database Connectivity

### 08. Containers on AWS

Learn how to run containerized applications using AWS services.

Topics:

- Amazon Elastic Container Registry (ECR)
- Amazon Elastic Container Service (ECS)
- AWS Fargate
- Amazon Elastic Kubernetes Service (EKS)
- Container Networking
- Container Deployment
- Container Monitoring

### 09. AWS Monitoring and Logging

Learn how to observe, monitor, and troubleshoot AWS infrastructure.

Topics:

- Amazon CloudWatch
- CloudWatch Metrics
- CloudWatch Logs
- CloudWatch Alarms
- CloudTrail
- AWS Config
- Monitoring Dashboards
- Notifications and Alerts

### 10. Infrastructure as Code

Learn how to create and manage AWS infrastructure through code.

Topics:

- Infrastructure as Code Fundamentals
- AWS CloudFormation
- Templates and Stacks
- Parameters and Outputs
- Stack Updates
- AWS CDK Fundamentals
- Terraform with AWS

### 11. AWS Security

Learn how to secure AWS infrastructure and applications.

Topics:

- AWS Shared Responsibility Model
- IAM Security Best Practices
- Encryption at Rest
- Encryption in Transit
- AWS KMS
- Secrets Manager
- Systems Manager Parameter Store
- Security Groups and Network ACLs
- AWS Security Hub
- GuardDuty

### 12. AWS CI/CD

Learn how to automate application building, testing, and deployment.

Topics:

- CI/CD Fundamentals
- AWS CodePipeline
- AWS CodeBuild
- AWS CodeDeploy
- GitHub Actions with AWS
- Automated Deployment
- Deployment Strategies
- Rollback Strategies

### 13. AWS Projects

Combine AWS services to build practical cloud infrastructure and deployment projects.

Each project should include:

- Project overview
- Architecture diagram
- AWS services used
- Prerequisites
- Implementation steps
- Configuration files
- Verification
- Troubleshooting
- Security considerations
- Cleanup instructions
- Screenshots

## Recommended Learning Approach

Each topic will follow a practical learning workflow:

1. **Documentation:** Create a README explaining the concept, architecture, purpose, and use cases.
2. **Concept Learning:** Understand the topic in simple language before implementation.
3. **Practical Implementation:** Configure and implement the concept using AWS.
4. **Verification:** Verify that the implementation works correctly.
5. **Troubleshooting:** Understand common errors and their solutions.
6. **Documentation Update:** Record practical commands, configurations, and results.
7. **GitHub Contribution:** Commit and push completed work separately.

## Repository Structure

The AWS directory will follow this structure as the learning topics are created:

```text
AWS/
├── README.md
├── 01-AWS-Fundamentals/
│   └── README.md
├── 02-IAM/
│   └── README.md
├── 03-EC2/
│   └── README.md
├── 04-VPC/
│   └── README.md
├── 05-S3/
│   └── README.md
├── 06-Load-Balancing-Auto-Scaling/
│   └── README.md
├── 07-Databases/
│   └── README.md
├── 08-Containers/
│   └── README.md
├── 09-Monitoring-Logging/
│   └── README.md
├── 10-Infrastructure-as-Code/
│   └── README.md
├── 11-Security/
│   └── README.md
├── 12-CI-CD/
│   └── README.md
└── 13-Projects/
    └── README.md
```

*This is the planned learning structure. Topic folders and practical files will be added progressively.*

## Important AWS Cost and Security Practices

- Understand AWS pricing before creating resources.
- Use the AWS Free Tier where eligible, but always verify current service pricing and eligibility.
- Never expose AWS access keys or secret credentials in GitHub.
- Use IAM roles and temporary credentials where possible.
- Apply the principle of least privilege.
- Enable MFA for important accounts.
- Monitor resource usage and unexpected charges.
- Delete temporary resources after completing labs.
- Avoid exposing services publicly unless required.
- Never commit `.env` files or credential-containing configuration files.

## Official AWS Documentation

- [AWS Documentation](https://docs.aws.amazon.com/)
- [AWS Getting Started](https://aws.amazon.com/getting-started/)
- [AWS Free Tier](https://aws.amazon.com/free/)
- [AWS Architecture Center](https://aws.amazon.com/architecture/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
- [AWS CLI Documentation](https://docs.aws.amazon.com/cli/)

---

## Learning Goal

Build a strong understanding of AWS by combining theoretical knowledge with hands-on implementation.

The final goal is to develop the ability to design, deploy, secure, monitor, and manage real-world cloud infrastructure using AWS and DevOps practices.
