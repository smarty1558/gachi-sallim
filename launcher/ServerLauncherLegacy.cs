using System;
using System.Diagnostics;
using System.IO;
using System.Net;

public static class ServerLauncherLegacy
{
    public static int Main()
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;
        Console.Title = "같이살림 개발 서버";

        string projectDirectory = FindProjectDirectory(AppDomain.CurrentDomain.BaseDirectory);
        string scriptPath = Path.Combine(projectDirectory, "scripts\\next-dev-inline.cjs");
        string nodePath = FindNode();

        Console.WriteLine("같이살림 개발 서버를 시작합니다.");
        Console.WriteLine("프로젝트: " + projectDirectory);
        Console.WriteLine("주소: http://localhost:3000");
        Console.WriteLine();

        if (!File.Exists(scriptPath))
        {
            Console.WriteLine("서버 실행 스크립트를 찾지 못했습니다.");
            Console.WriteLine(scriptPath);
            WaitBeforeExit();
            return 1;
        }

        if (IsServerOpen())
        {
            Console.WriteLine("이미 서버가 열려 있습니다.");
            Console.WriteLine("브라우저에서 http://localhost:3000 을 열어주세요.");
            WaitBeforeExit();
            return 0;
        }

        ProcessStartInfo startInfo = new ProcessStartInfo();
        startInfo.FileName = nodePath;
        startInfo.Arguments = "\"scripts\\next-dev-inline.cjs\"";
        startInfo.WorkingDirectory = projectDirectory;
        startInfo.UseShellExecute = false;
        startInfo.RedirectStandardOutput = false;
        startInfo.RedirectStandardError = false;

        try
        {
            Process process = Process.Start(startInfo);

            if (process == null)
            {
                Console.WriteLine("서버 프로세스를 시작하지 못했습니다.");
                WaitBeforeExit();
                return 1;
            }

            Console.WriteLine("서버를 여는 중입니다.");
            Console.WriteLine("Next.js가 Ready 상태가 되면 브라우저에서 http://localhost:3000 을 여세요.");
            Console.WriteLine();
            Console.WriteLine("중요: 이 창을 닫으면 서버도 같이 종료됩니다.");
            Console.WriteLine();

            process.WaitForExit();
            Console.WriteLine();
            Console.WriteLine("서버가 종료되었습니다. 종료 코드: " + process.ExitCode);
            WaitBeforeExit();
            return process.ExitCode;
        }
        catch (Exception error)
        {
            Console.WriteLine("서버 실행 중 오류가 발생했습니다.");
            Console.WriteLine(error.Message);
            WaitBeforeExit();
            return 1;
        }
    }

    private static string FindProjectDirectory(string startDirectory)
    {
        DirectoryInfo current = new DirectoryInfo(startDirectory);

        while (current != null)
        {
            if (File.Exists(Path.Combine(current.FullName, "package.json")) &&
                File.Exists(Path.Combine(current.FullName, "scripts\\next-dev-inline.cjs")))
            {
                return current.FullName;
            }

            current = current.Parent;
        }

        return Directory.GetCurrentDirectory();
    }

    private static string FindNode()
    {
        string programFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string[] candidates = new string[]
        {
            Path.Combine(programFiles, "nodejs\\node.exe"),
            "node.exe"
        };

        for (int i = 0; i < candidates.Length; i++)
        {
            try
            {
                ProcessStartInfo startInfo = new ProcessStartInfo();
                startInfo.FileName = candidates[i];
                startInfo.Arguments = "--version";
                startInfo.UseShellExecute = false;
                startInfo.RedirectStandardOutput = true;
                startInfo.RedirectStandardError = true;
                startInfo.CreateNoWindow = true;

                Process process = Process.Start(startInfo);

                if (process != null && process.WaitForExit(3000) && process.ExitCode == 0)
                {
                    return candidates[i];
                }
            }
            catch
            {
            }
        }

        return "node.exe";
    }

    private static bool IsServerOpen()
    {
        try
        {
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create("http://localhost:3000");
            request.Timeout = 2000;
            request.Method = "GET";

            using (HttpWebResponse response = (HttpWebResponse)request.GetResponse())
            {
                return response.StatusCode == HttpStatusCode.OK;
            }
        }
        catch
        {
            return false;
        }
    }

    private static void WaitBeforeExit()
    {
        Console.WriteLine();
        Console.WriteLine("아무 키나 누르면 창을 닫습니다.");
        Console.ReadKey(true);
    }
}
