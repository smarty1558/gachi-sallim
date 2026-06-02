using System.Diagnostics;
using System.Net;

var exeDirectory = AppContext.BaseDirectory;
var projectDirectory = FindProjectDirectory(exeDirectory);
var nodePath = FindNode();
var scriptPath = Path.Combine(projectDirectory, "scripts", "next-dev-inline.cjs");

Console.OutputEncoding = System.Text.Encoding.UTF8;
Console.Title = "같이살림 개발 서버";

Console.WriteLine("같이살림 개발 서버를 시작합니다.");
Console.WriteLine($"프로젝트: {projectDirectory}");
Console.WriteLine();

if (!File.Exists(scriptPath))
{
    Console.WriteLine("서버 실행 스크립트를 찾지 못했습니다.");
    Console.WriteLine(scriptPath);
    WaitBeforeExit();
    return 1;
}

if (await IsServerOpen())
{
    Console.WriteLine("이미 서버가 열려 있습니다.");
    Console.WriteLine("브라우저에서 http://localhost:3000 을 열어주세요.");
    WaitBeforeExit();
    return 0;
}

var startInfo = new ProcessStartInfo
{
    FileName = nodePath,
    Arguments = "\"scripts\\next-dev-inline.cjs\"",
    WorkingDirectory = projectDirectory,
    UseShellExecute = false,
    RedirectStandardOutput = false,
    RedirectStandardError = false
};

try
{
    using var process = Process.Start(startInfo);

    if (process is null)
    {
        Console.WriteLine("서버 프로세스를 시작하지 못했습니다.");
        WaitBeforeExit();
        return 1;
    }

    Console.WriteLine("서버를 여는 중입니다. 잠시만 기다려주세요.");
    Console.WriteLine("열리면 브라우저에서 http://localhost:3000 으로 접속하세요.");
    Console.WriteLine();
    Console.WriteLine("이 창을 닫으면 서버도 같이 종료됩니다.");
    Console.WriteLine();

    process.WaitForExit();
    Console.WriteLine();
    Console.WriteLine($"서버가 종료되었습니다. 종료 코드: {process.ExitCode}");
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

static string FindProjectDirectory(string startDirectory)
{
    var current = new DirectoryInfo(startDirectory);

    while (current is not null)
    {
        if (File.Exists(Path.Combine(current.FullName, "package.json")) &&
            File.Exists(Path.Combine(current.FullName, "scripts", "next-dev-inline.cjs")))
        {
            return current.FullName;
        }

        current = current.Parent;
    }

    return Directory.GetCurrentDirectory();
}

static string FindNode()
{
    var candidates = new[]
    {
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "nodejs", "node.exe"),
        "node.exe"
    };

    foreach (var candidate in candidates)
    {
        try
        {
            using var process = Process.Start(new ProcessStartInfo
            {
                FileName = candidate,
                Arguments = "--version",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            });

            process?.WaitForExit(3000);

            if (process?.ExitCode == 0)
            {
                return candidate;
            }
        }
        catch
        {
            // Try the next candidate.
        }
    }

    return "node.exe";
}

static async Task<bool> IsServerOpen()
{
    try
    {
        using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
        using var response = await client.GetAsync("http://localhost:3000");
        return response.StatusCode == HttpStatusCode.OK;
    }
    catch
    {
        return false;
    }
}

static void WaitBeforeExit()
{
    Console.WriteLine();
    Console.WriteLine("아무 키나 누르면 창을 닫습니다.");
    Console.ReadKey(intercept: true);
}
