# Linux

Linux fundamentals, system administration, shell commands, permissions, processes, services, SSH, networking, and troubleshooting.

This section covers Linux from beginner to advanced level, focusing on practical system administration skills required in real-world software engineering, cloud computing, and DevOps environments.

## Learning Objectives

By completing this section, I should be able to:

- Understand Linux architecture and its core components.
- Navigate the Linux filesystem confidently.
- Execute and combine essential Linux commands.
- Manage files, directories, users, and groups.
- Understand file permissions and ownership.
- Manage processes and system resources.
- Work with Linux services and systemd.
- Install, update, and manage software packages.
- Write basic Bash shell scripts.
- Configure SSH access and remote connections.
- Understand Linux networking and firewall basics.
- Monitor system performance and troubleshoot problems.
- Manage disks, partitions, and filesystem storage.
- Apply Linux administration skills in DevOps environments.

## Topics

| # | Topic | Description |
|---|---|---|
| 01 | Linux Introduction | Linux, distributions, kernel, and open-source fundamentals |
| 02 | Linux Architecture | Kernel, shell, system libraries, and user space |
| 03 | Linux Installation & Environment | Linux distributions, WSL, and terminal setup |
| 04 | Filesystem Hierarchy | Root directory, `/etc`, `/var`, `/home`, `/usr`, and other directories |
| 05 | Essential Linux Commands | `pwd`, `ls`, `cd`, `mkdir`, `touch`, `cp`, `mv`, and `rm` |
| 06 | File Viewing & Editing | `cat`, `less`, `head`, `tail`, `nano`, and `vim` |
| 07 | File Searching | `find`, `locate`, `grep`, and `which` |
| 08 | Text Processing | `sort`, `uniq`, `cut`, `awk`, `sed`, and `wc` |
| 09 | Input, Output & Redirection | Standard input, output, errors, pipes, and redirection |
| 10 | Users & Groups | User creation, modification, deletion, and group management |
| 11 | File Permissions | Read, write, execute, ownership, `chmod`, and `chown` |
| 12 | Sudo & Privilege Management | Root user, sudo, and administrative privileges |
| 13 | Package Management | APT, DPKG, repositories, and package installation |
| 14 | Process Management | Process IDs, foreground/background jobs, `ps`, `top`, and `kill` |
| 15 | System Services | systemd, `systemctl`, service management, and boot services |
| 16 | Scheduling & Automation | Cron jobs, `crontab`, and scheduled tasks |
| 17 | Bash Scripting | Variables, conditions, loops, functions, and script execution |
| 18 | Environment Variables | PATH, shell variables, and environment configuration |
| 19 | SSH & Remote Access | SSH keys, authentication, remote login, and secure file transfer |
| 20 | Linux Networking | IP addresses, DNS, ports, routes, and network interfaces |
| 21 | Firewall Management | UFW, firewall rules, and network access control |
| 22 | Disk & Storage Management | Disks, partitions, filesystems, mounting, and disk usage |
| 23 | Logs & System Monitoring | Journal logs, `/var/log`, `journalctl`, and resource monitoring |
| 24 | Kernel & System Information | Kernel modules, system information, and hardware details |
| 25 | Linux Security | Security updates, least privilege, SSH hardening, and access control |
| 26 | Troubleshooting | Diagnose filesystem, permission, process, service, and networking issues |
| 27 | Linux Projects | Practical Linux administration and automation projects |

## Learning Approach

Every topic follows a practical learning approach:

1. Understand the concept and terminology.
2. Learn how the feature works internally.
3. Understand real-world use cases.
4. Learn the required commands and options.
5. Execute commands step by step.
6. Verify results and expected behavior.
7. Practice troubleshooting common problems.
8. Document the implementation.

## Important Linux Concepts

The following concepts form the foundation of Linux system administration:

- **Kernel:** Core component that manages hardware and system resources.
- **Shell:** Interface used to communicate with the operating system through commands.
- **Terminal:** Application used to interact with a shell.
- **Filesystem:** Structure used to organize and store files.
- **Process:** A running instance of a program.
- **Service:** A background program that provides functionality to the system.
- **Permissions:** Rules controlling who can access or modify files.
- **SSH:** Secure protocol for remote system access.

## Practical Learning Environment

The practical exercises will primarily use:

- Ubuntu Linux
- Windows Subsystem for Linux (WSL 2)
- Bash shell
- Git Bash where appropriate
- Docker and Linux-based containers

Commands should be tested in the appropriate environment because some features differ between WSL, virtual machines, containers, and production Linux servers.

## Repository Structure

```text
Linux/
├── README.md
├── 01-Linux-Introduction/
├── 02-Linux-Architecture/
├── 03-Installation-Environment/
├── 04-Filesystem-Hierarchy/
├── 05-Essential-Commands/
├── 06-File-Viewing-Editing/
├── 07-File-Searching/
├── 08-Text-Processing/
├── 09-Input-Output-Redirection/
├── 10-Users-Groups/
├── 11-File-Permissions/
├── 12-Sudo-Privilege-Management/
├── 13-Package-Management/
├── 14-Process-Management/
├── 15-System-Services/
├── 16-Scheduling-Automation/
├── 17-Bash-Scripting/
├── 18-Environment-Variables/
├── 19-SSH-Remote-Access/
├── 20-Linux-Networking/
├── 21-Firewall-Management/
├── 22-Disk-Storage-Management/
├── 23-Logs-System-Monitoring/
├── 24-Kernel-System-Information/
├── 25-Linux-Security/
├── 26-Troubleshooting/
└── 27-Projects/
```

Create topic folders as learning progresses. Each topic folder should contain its own `README.md` and practical examples where applicable.

## Documentation Standard

For every topic, document:

- Definition and purpose
- Architecture and how it works
- Important commands and options
- When to use it and trade-offs
- Practical commands or configuration
- Verification and expected results
- Troubleshooting
- Official documentation

## Practical Projects

Projects will be added as concepts are learned and implemented.

Each project should include:

- Problem statement
- Requirements and prerequisites
- Architecture or workflow
- Step-by-step implementation
- Commands and configuration
- Expected results
- Screenshots where useful
- Troubleshooting

## Official Documentation

- [Linux Kernel Documentation](https://docs.kernel.org/)
- [Ubuntu Documentation](https://documentation.ubuntu.com/)
- [GNU Coreutils Manual](https://www.gnu.org/software/coreutils/manual/)
- [GNU Bash Manual](https://www.gnu.org/software/bash/manual/)
- [systemd Documentation](https://systemd.io/)

## Learning Progress

**Status:** Planned / In Progress

Update this status only after completing and verifying practical work.

---

**Goal:** Develop strong Linux system administration skills and confidently manage Linux environments used in software engineering, cloud computing, and DevOps.
